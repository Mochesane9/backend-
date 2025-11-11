const { db } = require('../config/firebase');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');

// Get institute profile
const getProfile = async (req, res) => {
  try {
    console.log('getProfile called - Full req.user:', JSON.stringify(req.user, null, 2));
    
    // Try different possible user ID fields
    const instituteId = req.user.id || req.user.userId || req.user._id;
    console.log('Extracted instituteId:', instituteId);

    if (!instituteId) {
      return res.status(400).json({ 
        error: 'User ID not found in token',
        availableKeys: Object.keys(req.user)
      });
    }

    const instituteRef = db.collection('users').doc(instituteId);
    const instituteDoc = await instituteRef.get();

    console.log('Institute document exists:', instituteDoc.exists);

    if (!instituteDoc.exists) {
      console.log('Institute not found for ID:', instituteId);
      return res.status(404).json({ error: 'Institute not found' });
    }

    const instituteData = instituteDoc.data();
    console.log('Institute data found');

    res.json({
      id: instituteId,
      email: instituteData.email,
      userType: instituteData.userType,
      profile: instituteData.profile || {},
      contact: instituteData.contact || {}
    });
  } catch (error) {
    console.error('Error in getProfile:', error);
    res.status(500).json({ error: 'Failed to get profile', details: error.message });
  }
};

// Update institute profile
const updateProfile = async (req, res) => {
  try {
    const instituteId = req.user.id || req.user.userId || req.user._id;
    const { name, description, phone, address, website, logo } = req.body;

    if (!instituteId) {
      return res.status(400).json({ error: 'User ID not found' });
    }

    const instituteRef = db.collection('users').doc(instituteId);

    await instituteRef.update({
      profile: {
        name,
        description,
        phone,
        address,
        website,
        logo,
        updatedAt: new Date()
      }
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error in updateProfile:', error);
    res.status(500).json({ error: 'Failed to update profile', details: error.message });
  }
};

// Add a faculty
const addFaculty = async (req, res) => {
  try {
    const instituteId = req.user.id || req.user.userId || req.user._id;
    const { name, description } = req.body;

    if (!instituteId) {
      return res.status(400).json({ error: 'User ID not found' });
    }

    if (!name) {
      return res.status(400).json({ error: 'Faculty name is required' });
    }

    const newFaculty = new Faculty({
      name,
      institutionId: instituteId,
      description: description || '',
      isActive: true
    });

    const facultyRef = await db.collection('faculties').add({
      ...newFaculty,
      createdAt: new Date()
    });

    res.status(201).json({
      message: 'Faculty added successfully',
      facultyId: facultyRef.id,
      faculty: newFaculty
    });
  } catch (error) {
    console.error('Error in addFaculty:', error);
    res.status(500).json({ error: 'Failed to add faculty', details: error.message });
  }
};

// Add a course
const addCourse = async (req, res) => {
  try {
    const instituteId = req.user.id || req.user.userId || req.user._id;
    const { name, faculty, duration, requirements, description } = req.body;

    if (!instituteId) {
      return res.status(400).json({ error: 'User ID not found' });
    }

    if (!name || !faculty) {
      return res.status(400).json({ error: 'Course name and faculty are required' });
    }

    const newCourse = new Course({
      name,
      institutionId: instituteId,
      faculty,
      duration,
      requirements: requirements || [],
      description: description || '',
      isActive: true
    });

    const courseRef = await db.collection('courses').add({
      ...newCourse,
      createdAt: new Date()
    });

    res.status(201).json({
      message: 'Course added successfully',
      courseId: courseRef.id,
      course: newCourse
    });
  } catch (error) {
    console.error('Error in addCourse:', error);
    res.status(500).json({ error: 'Failed to add course', details: error.message });
  }
};

// Get applications for institute courses
const getApplications = async (req, res) => {
  try {
    const instituteId = req.user.id || req.user.userId || req.user._id;

    if (!instituteId) {
      return res.status(400).json({ error: 'User ID not found' });
    }

    const applicationsRef = db.collection('applications');
    const snapshot = await applicationsRef
      .where('institutionId', '==', instituteId)
      .get();

    const applications = [];
    for (const doc of snapshot.docs) {
      const appData = doc.data();

      // Get course and student details
      const courseDoc = await db.collection('courses').doc(appData.courseId).get();
      const studentDoc = await db.collection('users').doc(appData.studentId).get();

      applications.push({
        id: doc.id,
        course: courseDoc.exists ? courseDoc.data() : null,
        student: studentDoc.exists ? studentDoc.data() : null,
        status: appData.status,
        applicationDate: appData.applicationDate
      });
    }

    res.json({ applications });
  } catch (error) {
    console.error('Error in getApplications:', error);
    res.status(500).json({ error: 'Failed to get applications', details: error.message });
  }
};

// Update application status
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, status } = req.body;

    if (!applicationId || !status) {
      return res.status(400).json({ error: 'Application ID and status are required' });
    }

    if (!['pending', 'admitted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const applicationRef = db.collection('applications').doc(applicationId);
    await applicationRef.update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Error in updateApplicationStatus:', error);
    res.status(500).json({ error: 'Failed to update application', details: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addFaculty,
  addCourse,
  getApplications,
  updateApplicationStatus
};