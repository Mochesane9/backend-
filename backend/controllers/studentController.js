const { db } = require('../config/firebase');
const Application = require('../models/Application');
const JobApplication = require('../models/JobApplication');

// Get student profile
const getProfile = async (req, res) => {
  try {
    const studentId = req.user.userId;
    
    const studentRef = db.collection('users').doc(studentId);
    const studentDoc = await studentRef.get();
    
    if (!studentDoc.exists) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const studentData = studentDoc.data();
    
    res.json({
      id: studentId,
      email: studentData.email,
      userType: studentData.userType,
      profile: studentData.profile || {},
      documents: studentData.documents || [],
      qualifications: studentData.qualifications || []
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile', details: error.message });
  }
};

// Update student profile
const updateProfile = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { personalInfo, qualifications } = req.body;

    const studentRef = db.collection('users').doc(studentId);
    
    await studentRef.update({
      profile: personalInfo,
      qualifications: qualifications,
      updatedAt: new Date()
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile', details: error.message });
  }
};

// Apply for a course
const applyForCourse = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { courseId, institutionId } = req.body;

    if (!courseId || !institutionId) {
      return res.status(400).json({ error: 'Course ID and Institution ID are required' });
    }

    // Check if student already applied to 2 courses in this institution
    const applicationsRef = db.collection('applications');
    const existingApps = await applicationsRef
      .where('studentId', '==', studentId)
      .where('institutionId', '==', institutionId)
      .get();

    if (existingApps.size >= 2) {
      return res.status(400).json({ error: 'Maximum 2 applications per institution allowed' });
    }

    // Check if already applied to this course
    const existingCourseApp = existingApps.docs.find(doc => 
      doc.data().courseId === courseId
    );

    if (existingCourseApp) {
      return res.status(400).json({ error: 'Already applied to this course' });
    }

    // Check student qualifications against course requirements
    const studentDoc = await db.collection('users').doc(studentId).get();
    const courseDoc = await db.collection('courses').doc(courseId).get();
    
    if (!courseDoc.exists) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const studentQualifications = studentDoc.data().qualifications || [];
    const courseRequirements = courseDoc.data().requirements || [];

    // Basic qualification check (you can enhance this logic)
    const hasRequiredQualifications = courseRequirements.every(req => 
      studentQualifications.includes(req)
    );

    if (!hasRequiredQualifications) {
      return res.status(400).json({ error: 'You do not meet the course requirements' });
    }

    // Create new application
    const newApplication = new Application({
      studentId,
      courseId,
      institutionId,
      status: 'pending',
      applicationDate: new Date(),
      documents: []
    });

    // Save application
    const applicationRef = await applicationsRef.add({
      ...newApplication,
      applicationDate: new Date()
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      applicationId: applicationRef.id,
      status: 'pending'
    });
  } catch (error) {
    res.status(500).json({ error: 'Application failed', details: error.message });
  }
};

// Get student's applications
const getApplications = async (req, res) => {
  try {
    const studentId = req.user.userId;

    const applicationsRef = db.collection('applications');
    const snapshot = await applicationsRef
      .where('studentId', '==', studentId)
      .get();

    const applications = [];
    for (const doc of snapshot.docs) {
      const appData = doc.data();
      
      // Get course details
      const courseDoc = await db.collection('courses').doc(appData.courseId).get();
      const institutionDoc = await db.collection('users').doc(appData.institutionId).get();
      
      applications.push({
        id: doc.id,
        course: courseDoc.exists ? courseDoc.data() : null,
        institution: institutionDoc.exists ? institutionDoc.data() : null,
        status: appData.status,
        applicationDate: appData.applicationDate
      });
    }

    res.json({ applications });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get applications', details: error.message });
  }
};

// Get admission results
const getAdmissionResults = async (req, res) => {
  try {
    const studentId = req.user.userId;

    const applicationsRef = db.collection('applications');
    const snapshot = await applicationsRef
      .where('studentId', '==', studentId)
      .where('status', 'in', ['admitted', 'rejected'])
      .get();

    const admissions = [];
    for (const doc of snapshot.docs) {
      const appData = doc.data();
      
      const courseDoc = await db.collection('courses').doc(appData.courseId).get();
      const institutionDoc = await db.collection('users').doc(appData.institutionId).get();
      
      admissions.push({
        id: doc.id,
        course: courseDoc.exists ? courseDoc.data() : null,
        institution: institutionDoc.exists ? institutionDoc.data() : null,
        status: appData.status,
        applicationDate: appData.applicationDate,
        decisionDate: appData.updatedAt || appData.applicationDate
      });
    }

    res.json({ admissions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get admission results', details: error.message });
  }
};

// Select admission (when admitted to multiple institutions)
const selectAdmission = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { selectedApplicationId } = req.body;

    if (!selectedApplicationId) {
      return res.status(400).json({ error: 'Application ID is required' });
    }

    // Get all admitted applications for this student
    const applicationsRef = db.collection('applications');
    const admittedApps = await applicationsRef
      .where('studentId', '==', studentId)
      .where('status', '==', 'admitted')
      .get();

    // Update all other admitted applications to rejected
    const batch = db.batch();
    
    for (const doc of admittedApps.docs) {
      if (doc.id === selectedApplicationId) {
        // Keep the selected one as admitted
        continue;
      }
      // Reject other admissions
      batch.update(doc.ref, { status: 'rejected', updatedAt: new Date() });
    }

    await batch.commit();

    res.json({ message: 'Admission selection completed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to select admission', details: error.message });
  }
};

// Upload documents
const uploadDocuments = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { documents } = req.body;

    if (!documents || !Array.isArray(documents)) {
      return res.status(400).json({ error: 'Documents array is required' });
    }

    const studentRef = db.collection('users').doc(studentId);
    await studentRef.update({
      documents: documents,
      documentsUpdatedAt: new Date()
    });

    res.json({ message: 'Documents updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload documents', details: error.message });
  }
};

// Upload transcripts
const uploadTranscripts = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { transcripts, certificates } = req.body;

    const studentRef = db.collection('users').doc(studentId);
    await studentRef.update({
      transcripts: transcripts || [],
      certificates: certificates || [],
      academicDocumentsUpdatedAt: new Date()
    });

    res.json({ message: 'Academic documents uploaded successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload academic documents', details: error.message });
  }
};

// Get available courses
const getAvailableCourses = async (req, res) => {
  try {
    const coursesRef = db.collection('courses');
    const snapshot = await coursesRef
      .where('isActive', '==', true)
      .get();

    const courses = [];
    for (const doc of snapshot.docs) {
      const courseData = doc.data();
      const institutionDoc = await db.collection('users').doc(courseData.institutionId).get();
      
      courses.push({
        id: doc.id,
        ...courseData,
        institution: institutionDoc.exists ? institutionDoc.data() : null
      });
    }

    res.json({ courses });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get courses', details: error.message });
  }
};

// Get job postings
const getJobPostings = async (req, res) => {
  try {
    const jobsRef = db.collection('jobs');
    const snapshot = await jobsRef
      .where('isActive', '==', true)
      .get();

    const jobs = [];
    for (const doc of snapshot.docs) {
      const jobData = doc.data();
      const companyDoc = await db.collection('users').doc(jobData.companyId).get();
      
      jobs.push({
        id: doc.id,
        ...jobData,
        company: companyDoc.exists ? companyDoc.data() : null
      });
    }

    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get job postings', details: error.message });
  }
};

// Apply for job
const applyForJob = async (req, res) => {
  try {
    const studentId = req.user.userId;
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }

    // Check if already applied
    const existingApp = await db.collection('jobApplications')
      .where('studentId', '==', studentId)
      .where('jobId', '==', jobId)
      .get();

    if (!existingApp.empty) {
      return res.status(400).json({ error: 'Already applied to this job' });
    }

    // Create job application
    const newJobApplication = new JobApplication({
      studentId,
      jobId,
      status: 'pending',
      applicationDate: new Date(),
      coverLetter: coverLetter || ''
    });

    const applicationRef = await db.collection('jobApplications').add({
      ...newJobApplication,
      applicationDate: new Date()
    });

    res.status(201).json({
      message: 'Job application submitted successfully',
      applicationId: applicationRef.id
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to apply for job', details: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,  // ADD THIS LINE
  applyForCourse,
  getApplications,
  getAdmissionResults,
  selectAdmission,
  uploadDocuments,
  uploadTranscripts,
  getAvailableCourses,
  getJobPostings,
  applyForJob
};