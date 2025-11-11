const { db } = require('../config/firebase');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');

// Get company profile
const getProfile = async (req, res) => {
  try {
    const companyId = req.user.userId;
    
    const companyRef = db.collection('users').doc(companyId);
    const companyDoc = await companyRef.get();
    
    if (!companyDoc.exists) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const companyData = companyDoc.data();
    
    res.json({
      id: companyId,
      email: companyData.email,
      userType: companyData.userType,
      profile: companyData.profile || {},
      contact: companyData.contact || {}
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile', details: error.message });
  }
};

// Update company profile
const updateProfile = async (req, res) => {
  try {
    const companyId = req.user.userId;
    const { name, description, industry, phone, address, website, logo } = req.body;

    const companyRef = db.collection('users').doc(companyId);
    
    await companyRef.update({
      profile: {
        name,
        description,
        industry,
        phone,
        address, 
        website,
        logo,
        updatedAt: new Date()
      }
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile', details: error.message });
  }
};

// Post a job
const postJob = async (req, res) => {
  try {
    const companyId = req.user.userId;
    const { title, description, requirements, qualifications, deadline } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Job title and description are required' });
    }

    const newJob = new Job({
      companyId,
      title,
      description,
      requirements: requirements || [],
      qualifications: qualifications || [],
      deadline: deadline ? new Date(deadline) : null,
      isActive: true
    });

    const jobRef = await db.collection('jobs').add({
      ...newJob,
      createdAt: new Date()
    });

    res.status(201).json({
      message: 'Job posted successfully',
      jobId: jobRef.id,
      job: newJob
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to post job', details: error.message });
  }
};

// Get company's jobs
const getJobs = async (req, res) => {
  try {
    const companyId = req.user.userId;

    const jobsRef = db.collection('jobs');
    const snapshot = await jobsRef
      .where('companyId', '==', companyId)
      .get();

    const jobs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get jobs', details: error.message });
  }
};

// Get job applications for company's jobs
const getJobApplications = async (req, res) => {
  try {
    const companyId = req.user.userId;
    const { jobId } = req.query;

    let query = db.collection('jobApplications');
    
    if (jobId) {
      // Get applications for specific job
      query = query.where('jobId', '==', jobId);
    } else {
      // Get applications for all company jobs
      const jobsSnapshot = await db.collection('jobs')
        .where('companyId', '==', companyId)
        .get();
      
      const jobIds = jobsSnapshot.docs.map(doc => doc.id);
      query = query.where('jobId', 'in', jobIds);
    }

    const snapshot = await query.get();

    const applications = [];
    for (const doc of snapshot.docs) {
      const appData = doc.data();
      
      // Get job and student details
      const jobDoc = await db.collection('jobs').doc(appData.jobId).get();
      const studentDoc = await db.collection('users').doc(appData.studentId).get();
      
      applications.push({
        id: doc.id,
        job: jobDoc.exists ? jobDoc.data() : null,
        student: studentDoc.exists ? studentDoc.data() : null,
        status: appData.status,
        applicationDate: appData.applicationDate,
        coverLetter: appData.coverLetter
      });
    }

    res.json({ applications });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get job applications', details: error.message });
  }
};

// Update job application status
const updateJobApplicationStatus = async (req, res) => {
  try {
    const { applicationId, status } = req.body;

    if (!applicationId || !status) {
      return res.status(400).json({ error: 'Application ID and status are required' });
    }

    if (!['pending', 'reviewed', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const applicationRef = db.collection('jobApplications').doc(applicationId);
    await applicationRef.update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Job application status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update job application', details: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  postJob,
  getJobs,
  getJobApplications,
  updateJobApplicationStatus
};