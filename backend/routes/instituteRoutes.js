const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const auth = require('../middleware/auth');

// Get institute profile
router.get('/profile', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;
    
    const instituteDoc = await admin.firestore()
      .collection('institutions')
      .doc(instituteId)
      .get();

    if (!instituteDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Institute profile not found'
      });
    }

    res.json({
      success: true,
      profile: instituteDoc.data()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch institute profile'
    });
  }
});

// Update institute profile
router.put('/profile', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;
    const profileData = req.body;

    // Validate required fields
    if (!profileData.name || !profileData.phone || !profileData.address) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, and address are required fields'
      });
    }

    await admin.firestore()
      .collection('institutions')
      .doc(instituteId)
      .update({
        ...profileData,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Add new course
router.post('/courses', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;
    const courseData = req.body;

    // Validate required fields
    if (!courseData.name || !courseData.faculty || !courseData.duration) {
      return res.status(400).json({
        success: false,
        message: 'Course name, faculty, and duration are required'
      });
    }

    const courseRef = await admin.firestore()
      .collection('courses')
      .add({
        ...courseData,
        instituteId: instituteId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        status: 'Active',
        students: 0
      });

    res.json({
      success: true,
      message: 'Course added successfully',
      courseId: courseRef.id
    });
  } catch (error) {
    console.error('Add course error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add course'
    });
  }
});

// Add new faculty
router.post('/faculties', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;
    const facultyData = req.body;

    if (!facultyData.name) {
      return res.status(400).json({
        success: false,
        message: 'Faculty name is required'
      });
    }

    const facultyRef = await admin.firestore()
      .collection('faculties')
      .add({
        ...facultyData,
        instituteId: instituteId,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

    res.json({
      success: true,
      message: 'Faculty added successfully',
      facultyId: facultyRef.id
    });
  } catch (error) {
    console.error('Add faculty error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add faculty'
    });
  }
});

// Get applications for this institute
router.get('/applications', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;

    // Get institute courses first
    const coursesSnapshot = await admin.firestore()
      .collection('courses')
      .where('instituteId', '==', instituteId)
      .get();

    const courseIds = coursesSnapshot.docs.map(doc => doc.id);

    if (courseIds.length === 0) {
      return res.json({
        success: true,
        applications: []
      });
    }

    // Get applications for these courses
    const applicationsSnapshot = await admin.firestore()
      .collection('applications')
      .where('courseId', 'in', courseIds)
      .orderBy('applicationDate', 'desc')
      .get();

    const applications = [];
    
    for (const doc of applicationsSnapshot.docs) {
      const application = doc.data();
      const applicationId = doc.id;

      // Get student details
      let studentData = {};
      if (application.studentId) {
        const studentDoc = await admin.firestore()
          .collection('students')
          .doc(application.studentId)
          .get();
        if (studentDoc.exists) {
          studentData = studentDoc.data();
        }
      }

      // Get course details
      let courseData = {};
      if (application.courseId) {
        const courseDoc = await admin.firestore()
          .collection('courses')
          .doc(application.courseId)
          .get();
        if (courseDoc.exists) {
          courseData = courseDoc.data();
        }
      }

      applications.push({
        id: applicationId,
        studentName: studentData.fullName || 'N/A',
        studentEmail: studentData.email || 'N/A',
        courseName: courseData.name || 'N/A',
        applicationDate: application.applicationDate,
        status: application.status || 'pending',
        ...application
      });
    }

    res.json({
      success: true,
      applications: applications
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
});

// Update application status
router.put('/applications/:applicationId/status', auth, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!['pending', 'admitted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be: pending, admitted, or rejected'
      });
    }

    await admin.firestore()
      .collection('applications')
      .doc(applicationId)
      .update({
        status: status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

    res.json({
      success: true,
      message: `Application ${status} successfully`
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application status'
    });
  }
});

// Get institute courses
router.get('/courses', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;

    const coursesSnapshot = await admin.firestore()
      .collection('courses')
      .where('instituteId', '==', instituteId)
      .orderBy('createdAt', 'desc')
      .get();

    const courses = coursesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({
      success: true,
      courses: courses
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses'
    });
  }
});

// Get institute faculties
router.get('/faculties', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;

    const facultiesSnapshot = await admin.firestore()
      .collection('faculties')
      .where('instituteId', '==', instituteId)
      .orderBy('createdAt', 'desc')
      .get();

    const faculties = facultiesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({
      success: true,
      faculties: faculties
    });
  } catch (error) {
    console.error('Get faculties error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch faculties'
    });
  }
});

// Publish admissions
router.post('/admissions', auth, async (req, res) => {
  try {
    const instituteId = req.user.uid;
    const { isOpen, openingDate, closingDate, requirements } = req.body;

    await admin.firestore()
      .collection('institutions')
      .doc(instituteId)
      .update({
        admissionsOpen: isOpen,
        admissionsOpeningDate: openingDate,
        admissionsClosingDate: closingDate,
        admissionsRequirements: requirements,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

    res.json({
      success: true,
      message: `Admissions ${isOpen ? 'published' : 'closed'} successfully`
    });
  } catch (error) {
    console.error('Publish admissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update admissions'
    });
  }
});

module.exports = router;