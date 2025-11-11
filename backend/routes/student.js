const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../config/firebase');

// Test Firebase connection
router.get('/test-firebase', auth, async (req, res) => {
  try {
    console.log('Testing Firebase connection for user:', req.user.id);
    
    if (!db) {
      return res.status(500).json({ 
        success: false, 
        error: 'Firebase not initialized' 
      });
    }
    
    // Test write operation
    const testRef = db.collection('testConnection').doc(req.user.id);
    await testRef.set({
      test: true,
      timestamp: new Date(),
      user: req.user.id,
      message: 'Firebase connection test successful'
    });
    
    // Test read operation
    const testDoc = await testRef.get();
    
    if (testDoc.exists) {
      const data = testDoc.data();
      console.log('Firebase test successful:', data);
      res.json({ 
        success: true, 
        message: 'Firebase is working perfectly!',
        data: data 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Firebase write succeeded but read failed' 
      });
    }
    
  } catch (error) {
    console.error('Firebase test error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Firebase connection failed: ' + error.message 
    });
  }
});

// Get student profile
router.get('/profile', auth, async (req, res) => {
  try {
    console.log('Fetching profile for student:', req.user.id);
    
    const studentRef = db.collection('students').doc(req.user.id);
    const studentDoc = await studentRef.get();
    
    if (!studentDoc.exists) {
      console.log('Creating new student profile');
      // Create initial student profile
      const initialProfile = {
        email: req.user.email || '',
        fullName: '',
        phoneNumber: '',
        qualifications: '',
        careerInterests: '',
        profileCompleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await studentRef.set(initialProfile);
      return res.json({ 
        success: true, 
        profile: initialProfile 
      });
    }
    
    const studentData = studentDoc.data();
    console.log('Found existing profile:', studentData);
    
    res.json({ 
      success: true, 
      profile: studentData 
    });
    
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to load profile' 
    });
  }
});

// Update student profile
router.put('/profile', auth, async (req, res) => {
  try {
    console.log('Updating profile for:', req.user.id);
    console.log('Profile data received:', req.body);
    
    const { fullName, phoneNumber, qualifications, careerInterests } = req.body;
    
    // Validate required fields
    if (!fullName || !qualifications) {
      return res.status(400).json({
        success: false,
        error: 'Full name and qualifications are required'
      });
    }
    
    const studentRef = db.collection('students').doc(req.user.id);
    
    // Prepare update data
    const updateData = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber ? phoneNumber.trim() : '',
      qualifications: qualifications.trim(),
      careerInterests: careerInterests ? careerInterests.trim() : '',
      profileCompleted: true,
      updatedAt: new Date()
    };
    
    console.log('Saving to Firestore:', updateData);
    
    // Use set with merge: true to create or update
    await studentRef.set(updateData, { merge: true });
    
    console.log('Profile updated successfully');
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updateData
    });
    
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile. Please try again.'
    });
  }
});

// Get available courses
router.get('/courses', auth, async (req, res) => {
  try {
    console.log('Fetching courses for student:', req.user.id);
    
    // Get student profile first to check qualifications
    const studentRef = db.collection('students').doc(req.user.id);
    const studentDoc = await studentRef.get();
    const studentProfile = studentDoc.exists ? studentDoc.data() : {};
    
    const coursesSnapshot = await db.collection('courses').get();
    
    if (coursesSnapshot.empty) {
      console.log('No courses found in database, returning sample data');
      // Return sample courses for testing
      const sampleCourses = [
        {
          id: 'cs-001',
          name: 'Computer Science',
          code: 'CS101',
          description: 'Bachelor of Science in Computer Science',
          duration: '4 years',
          requirements: 'Mathematics, English, Science',
          institution: { name: 'National University of Lesotho', id: 'nu-001' },
          status: 'active',
          institutionId: 'nu-001'
        },
        {
          id: 'ba-001',
          name: 'Business Administration',
          code: 'BA201',
          description: 'Bachelor of Business Administration',
          duration: '3 years',
          requirements: 'Mathematics, English, Commerce',
          institution: { name: 'Limkokwing University', id: 'lim-001' },
          status: 'active',
          institutionId: 'lim-001'
        },
        {
          id: 'it-001',
          name: 'Information Technology',
          code: 'IT301',
          description: 'Diploma in Information Technology',
          duration: '2 years',
          requirements: 'Mathematics, English, Computer Studies',
          institution: { name: 'Lesotho College of Education', id: 'lce-001' },
          status: 'active',
          institutionId: 'lce-001'
        },
        {
          id: 'eng-001',
          name: 'Electrical Engineering',
          code: 'EE401',
          description: 'Bachelor of Engineering in Electrical Engineering',
          duration: '5 years',
          requirements: 'Mathematics, Physics, Chemistry',
          institution: { name: 'National University of Lesotho', id: 'nu-001' },
          status: 'active',
          institutionId: 'nu-001'
        }
      ];
      return res.json({ success: true, courses: sampleCourses });
    }
    
    const courses = [];
    for (const doc of coursesSnapshot.docs) {
      const courseData = doc.data();
      courses.push({
        id: doc.id,
        ...courseData
      });
    }
    
    console.log(`Returning ${courses.length} courses`);
    res.json({ success: true, courses });
    
  } catch (error) {
    console.error('Courses fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch courses' 
    });
  }
});

// Apply for course - WITH PROPER LIMIT ENFORCEMENT
router.post('/apply', auth, async (req, res) => {
  try {
    console.log('Course application request from:', req.user.id);
    console.log('Application data:', req.body);
    
    const { courseId, institutionId } = req.body;
    
    if (!courseId || !institutionId) {
      return res.status(400).json({
        success: false,
        error: 'Course ID and Institution ID are required'
      });
    }
    
    // Get student profile for name and details
    const studentRef = db.collection('students').doc(req.user.id);
    const studentDoc = await studentRef.get();
    
    if (!studentDoc.exists) {
      return res.status(400).json({
        success: false,
        error: 'Please complete your profile before applying'
      });
    }
    
    const studentProfile = studentDoc.data();
    
    // Check existing applications for this institution
    const applicationsSnapshot = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .where('institutionId', '==', institutionId)
      .get();
    
    if (applicationsSnapshot.size >= 2) {
      return res.status(400).json({
        success: false,
        error: 'You can only apply to maximum 2 courses per institution'
      });
    }
    
    // Check if already applied to this course
    const existingApp = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .where('courseId', '==', courseId)
      .get();
    
    if (!existingApp.empty) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied to this course'
      });
    }
    
    // Get course details
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      return res.status(400).json({
        success: false,
        error: 'Course not found'
      });
    }
    
    const courseData = courseDoc.data();
    
    // Create application with full student details
    const applicationData = {
      studentId: req.user.id,
      studentName: studentProfile.fullName || 'Not Provided',
      studentEmail: studentProfile.email || req.user.email,
      studentQualifications: studentProfile.qualifications || '',
      courseId: courseId,
      courseName: courseData.name || 'Unknown Course',
      institutionId: institutionId,
      institutionName: courseData.institution?.name || 'Unknown Institution',
      status: 'pending',
      applicationDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Creating application with student details:', applicationData);
    
    const applicationRef = await db.collection('applications').add(applicationData);
    
    res.json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: applicationRef.id,
      application: applicationData
    });
    
  } catch (error) {
    console.error('Application error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit application: ' + error.message
    });
  }
});

// Get student applications
router.get('/applications', auth, async (req, res) => {
  try {
    console.log('Fetching applications for student:', req.user.id);
    
    const applicationsSnapshot = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .get();
    
    const applications = [];
    
    for (const doc of applicationsSnapshot.docs) {
      const applicationData = doc.data();
      applications.push({
        id: doc.id,
        ...applicationData
      });
    }
    
    // Sort by application date (newest first)
    applications.sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate));
    
    console.log(`Found ${applications.length} applications for student`);
    res.json({
      success: true,
      applications: applications
    });
    
  } catch (error) {
    console.error('Applications fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch applications'
    });
  }
});

// Upload documents
router.post('/documents', auth, async (req, res) => {
  try {
    const { documents } = req.body;
    
    if (!documents || !Array.isArray(documents)) {
      return res.status(400).json({
        success: false,
        error: 'Valid documents array is required'
      });
    }
    
    const studentRef = db.collection('students').doc(req.user.id);
    
    await studentRef.set({
      documents: documents,
      documentsUpdatedAt: new Date()
    }, { merge: true });
    
    res.json({
      success: true,
      message: 'Documents uploaded successfully'
    });
    
  } catch (error) {
    console.error('Documents upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload documents'
    });
  }
});

// Get job postings
router.get('/jobs', auth, async (req, res) => {
  try {
    console.log('Fetching job postings for student:', req.user.id);
    
    const jobsSnapshot = await db.collection('jobs')
      .where('status', '==', 'active')
      .get();
    
    const jobs = [];
    
    for (const doc of jobsSnapshot.docs) {
      const jobData = doc.data();
      jobs.push({
        id: doc.id,
        ...jobData
      });
    }
    
    // If no jobs, return sample data
    if (jobs.length === 0) {
      console.log('No jobs found, returning sample job data');
      jobs.push(
        {
          id: 'job-001',
          title: 'Junior Software Developer',
          company: 'Tech Solutions Lesotho',
          location: 'Maseru',
          type: 'Full-time',
          salary: 'M8,000 - M12,000',
          description: 'We are looking for a passionate Junior Software Developer to design, develop and implement software solutions. The ideal candidate should have strong programming skills and a degree in Computer Science.',
          requirements: 'BSc in Computer Science, Knowledge of JavaScript, React, Node.js, Database management',
          qualifications: 'Computer Science or related field, Strong problem-solving skills',
          postedDate: new Date(),
          status: 'active'
        },
        {
          id: 'job-002',
          title: 'Business Analyst Trainee',
          company: 'Finance Corp Lesotho',
          location: 'Maseru',
          type: 'Full-time',
          salary: 'M6,000 - M9,000',
          description: 'Entry-level business analyst position for recent graduates. You will work with stakeholders to analyze business processes and recommend improvements.',
          requirements: 'Business degree, Analytical skills, Communication skills, Problem-solving',
          qualifications: 'Business Administration, Economics or related field',
          postedDate: new Date(),
          status: 'active'
        },
        {
          id: 'job-003',
          title: 'IT Support Specialist',
          company: 'Government IT Department',
          location: 'Maseru',
          type: 'Contract',
          salary: 'M7,000 - M10,000',
          description: 'Provide technical support and maintain IT systems for government departments. Troubleshoot hardware and software issues.',
          requirements: 'IT Diploma, Troubleshooting skills, Customer service, Network administration',
          qualifications: 'Information Technology or related field',
          postedDate: new Date(),
          status: 'active'
        },
        {
          id: 'job-004',
          title: 'Marketing Assistant',
          company: 'Retail Solutions Ltd',
          location: 'Maseru',
          type: 'Part-time',
          salary: 'M5,000 - M7,000',
          description: 'Support marketing team with campaign execution, social media management, and market research.',
          requirements: 'Marketing knowledge, Social media skills, Communication skills',
          qualifications: 'Marketing, Business or related field',
          postedDate: new Date(),
          status: 'active'
        }
      );
    }
    
    console.log(`Returning ${jobs.length} job postings`);
    res.json({
      success: true,
      jobs: jobs
    });
    
  } catch (error) {
    console.error('Jobs fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs'
    });
  }
});

// Apply for job - PROFESSIONAL VERSION
router.post('/jobs/apply', auth, async (req, res) => {
  try {
    console.log('Job application request received:', req.body);
    console.log('User applying for job:', req.user.id);
    
    const { jobId, coverLetter } = req.body;
    
    if (!jobId) {
      return res.status(400).json({
        success: false,
        error: 'Job ID is required'
      });
    }
    
    // Get student profile for name and details
    const studentRef = db.collection('students').doc(req.user.id);
    const studentDoc = await studentRef.get();
    const studentProfile = studentDoc.exists ? studentDoc.data() : {};
    
    // Check if student has already applied for this job
    const existingJobApplications = await db.collection('jobApplications')
      .where('studentId', '==', req.user.id)
      .where('jobId', '==', jobId)
      .get();
    
    if (!existingJobApplications.empty) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied for this job'
      });
    }
    
    // Get job details
    const jobDoc = await db.collection('jobs').doc(jobId).get();
    let jobData = {};
    
    if (jobDoc.exists) {
      jobData = jobDoc.data();
    } else {
      // If job doesn't exist, create mock job data based on jobId
      const mockJobs = {
        'job-001': {
          title: 'Software Developer',
          company: 'Tech Solutions Lesotho',
          location: 'Maseru',
          type: 'Full-time'
        },
        'job-002': {
          title: 'Business Analyst',
          company: 'Finance Corp Lesotho', 
          location: 'Maseru',
          type: 'Full-time'
        },
        'job-003': {
          title: 'IT Support Specialist',
          company: 'Government IT Department',
          location: 'Maseru', 
          type: 'Contract'
        },
        'job-004': {
          title: 'Marketing Assistant',
          company: 'Retail Solutions Ltd',
          location: 'Maseru',
          type: 'Part-time'
        }
      };
      
      jobData = mockJobs[jobId] || {
        title: 'Professional Position',
        company: 'Leading Company',
        location: 'Maseru',
        type: 'Full-time'
      };
    }
    
    const jobApplicationData = {
      studentId: req.user.id,
      studentName: studentProfile.fullName || 'Student Applicant',
      studentEmail: studentProfile.email || req.user.email,
      studentQualifications: studentProfile.qualifications || '',
      studentCareerInterests: studentProfile.careerInterests || '',
      jobId: jobId,
      jobTitle: jobData.title || 'Professional Position',
      company: jobData.company || 'Leading Company',
      location: jobData.location || 'Maseru',
      jobType: jobData.type || 'Full-time',
      coverLetter: coverLetter || `I am excited to apply for the ${jobData.title || 'this position'}. My qualifications: ${studentProfile.qualifications || 'Not specified'}. Career interests: ${studentProfile.careerInterests || 'Not specified'}`,
      applicationDate: new Date(),
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Creating job application:', jobApplicationData);
    
    // Save to jobApplications collection
    const applicationRef = await db.collection('jobApplications').add(jobApplicationData);
    
    // Update student's job applications count
    await studentRef.set({
      totalJobApplications: (studentProfile.totalJobApplications || 0) + 1,
      lastJobApplicationDate: new Date()
    }, { merge: true });
    
    res.json({ 
      success: true, 
      message: 'Job application submitted successfully!',
      applicationId: applicationRef.id,
      application: jobApplicationData
    });
    
  } catch (error) {
    console.error('Job application error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to submit job application: ' + error.message 
    });
  }
});

// Get student's job applications
router.get('/jobs/applications', auth, async (req, res) => {
  try {
    console.log('Fetching job applications for student:', req.user.id);
    
    const jobApplicationsSnapshot = await db.collection('jobApplications')
      .where('studentId', '==', req.user.id)
      .get();
    
    const jobApplications = [];
    
    for (const doc of jobApplicationsSnapshot.docs) {
      const applicationData = doc.data();
      jobApplications.push({
        id: doc.id,
        ...applicationData
      });
    }
    
    // Sort by application date (newest first)
    jobApplications.sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate));
    
    console.log(`Found ${jobApplications.length} job applications for student`);
    res.json({
      success: true,
      applications: jobApplications
    });
    
  } catch (error) {
    console.error('Job applications fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch job applications'
    });
  }
});

// Get admission results
router.get('/admissions', auth, async (req, res) => {
  try {
    console.log('Fetching admission results for student:', req.user.id);
    
    const admissionsSnapshot = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .where('status', 'in', ['admitted', 'rejected'])
      .get();
    
    const admissions = [];
    
    for (const doc of admissionsSnapshot.docs) {
      const admissionData = doc.data();
      admissions.push({
        id: doc.id,
        ...admissionData
      });
    }
    
    // Sort by decision date (newest first)
    admissions.sort((a, b) => new Date(b.updatedAt || b.applicationDate) - new Date(a.updatedAt || a.applicationDate));
    
    console.log(`Found ${admissions.length} admission results for student`);
    res.json({
      success: true,
      admissions: admissions
    });
    
  } catch (error) {
    console.error('Admissions fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch admission results'
    });
  }
});

// Select admission (when student is admitted to multiple institutions)
router.post('/admissions/select', auth, async (req, res) => {
  try {
    const { selectedApplicationId } = req.body;
    
    if (!selectedApplicationId) {
      return res.status(400).json({
        success: false,
        error: 'Selected application ID is required'
      });
    }
    
    console.log('Student selecting admission:', req.user.id, 'Selected:', selectedApplicationId);
    
    // Get all admitted applications for this student
    const admittedApplications = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .where('status', '==', 'admitted')
      .get();
    
    // Update the selected application to confirmed
    const selectedAppRef = db.collection('applications').doc(selectedApplicationId);
    await selectedAppRef.update({
      status: 'confirmed',
      confirmedAt: new Date()
    });
    
    // Reject all other admitted applications
    const batch = db.batch();
    
    for (const doc of admittedApplications.docs) {
      if (doc.id !== selectedApplicationId) {
        const appRef = db.collection('applications').doc(doc.id);
        batch.update(appRef, {
          status: 'rejected',
          rejectionReason: 'Student selected another institution',
          updatedAt: new Date()
        });
      }
    }
    
    await batch.commit();
    
    res.json({
      success: true,
      message: 'Admission selection confirmed successfully!',
      selectedApplicationId: selectedApplicationId
    });
    
  } catch (error) {
    console.error('Admission selection error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to confirm admission selection'
    });
  }
});

// Get dashboard statistics
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    console.log('Fetching dashboard stats for student:', req.user.id);
    
    const studentRef = db.collection('students').doc(req.user.id);
    const studentDoc = await studentRef.get();
    const studentProfile = studentDoc.exists ? studentDoc.data() : {};
    
    // Get course applications count
    const courseApplicationsSnapshot = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .get();
    
    // Get job applications count  
    const jobApplicationsSnapshot = await db.collection('jobApplications')
      .where('studentId', '==', req.user.id)
      .get();
    
    // Get admitted courses count
    const admittedApplicationsSnapshot = await db.collection('applications')
      .where('studentId', '==', req.user.id)
      .where('status', '==', 'admitted')
      .get();
    
    const stats = {
      totalCourseApplications: courseApplicationsSnapshot.size,
      totalJobApplications: jobApplicationsSnapshot.size,
      admittedCourses: admittedApplicationsSnapshot.size,
      pendingCourseApplications: courseApplicationsSnapshot.size - admittedApplicationsSnapshot.size,
      profileCompletion: studentProfile.profileCompleted ? 100 : 
        (studentProfile.fullName && studentProfile.qualifications ? 80 : 40),
      documentsCount: studentProfile.documents ? studentProfile.documents.length : 0
    };
    
    console.log('Dashboard stats:', stats);
    res.json({
      success: true,
      stats: stats
    });
    
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics'
    });
  }
});

module.exports = router;