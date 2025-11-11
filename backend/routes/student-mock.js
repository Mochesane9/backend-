const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Mock student data storage (in-memory)
const mockStudents = {};

// Get student profile - MOCK
router.get('/profile', auth, async (req, res) => {
  try {
    console.log('MOCK: Fetching profile for:', req.user.id);
    
    // Get or create mock student profile
    if (!mockStudents[req.user.id]) {
      mockStudents[req.user.id] = {
        email: req.user.email,
        fullName: '',
        phoneNumber: '',
        qualifications: '',
        careerInterests: '',
        profileCompleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }
    
    res.json({ 
      success: true, 
      profile: mockStudents[req.user.id] 
    });
    
  } catch (error) {
    console.error('MOCK Profile fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to load profile' 
    });
  }
});

// Update student profile - MOCK (GUARANTEED TO WORK)
router.put('/profile', auth, async (req, res) => {
  try {
    console.log('MOCK: Updating profile for:', req.user.id);
    console.log('MOCK: Profile data:', req.body);
    
    const { fullName, phoneNumber, qualifications, careerInterests } = req.body;
    
    // Validate required fields
    if (!fullName || !qualifications) {
      return res.status(400).json({
        success: false,
        error: 'Full name and qualifications are required'
      });
    }
    
    // Update mock data
    mockStudents[req.user.id] = {
      ...mockStudents[req.user.id],
      fullName: fullName.trim(),
      phoneNumber: phoneNumber ? phoneNumber.trim() : '',
      qualifications: qualifications.trim(),
      careerInterests: careerInterests ? careerInterests.trim() : '',
      profileCompleted: true,
      updatedAt: new Date()
    };
    
    console.log('MOCK: Profile updated successfully');
    
    res.json({
      success: true,
      message: 'Profile updated successfully!',
      profile: mockStudents[req.user.id]
    });
    
  } catch (error) {
    console.error('MOCK Profile update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile'
    });
  }
});

// Get available courses - MOCK
router.get('/courses', auth, async (req, res) => {
  try {
    console.log('MOCK: Fetching courses');
    
    const mockCourses = [
      {
        id: 'cs-001',
        name: 'Computer Science',
        code: 'CS101',
        description: 'Bachelor of Science in Computer Science',
        duration: '4 years',
        requirements: 'Mathematics, English, Science',
        institution: { name: 'National University of Lesotho' },
        status: 'active'
      },
      {
        id: 'ba-001',
        name: 'Business Administration',
        code: 'BA201',
        description: 'Bachelor of Business Administration',
        duration: '3 years',
        requirements: 'Mathematics, English, Commerce',
        institution: { name: 'Limkokwing University' },
        status: 'active'
      },
      {
        id: 'it-001',
        name: 'Information Technology',
        code: 'IT301',
        description: 'Diploma in Information Technology',
        duration: '2 years',
        requirements: 'Mathematics, English, Computer Studies',
        institution: { name: 'Lesotho College of Education' },
        status: 'active'
      },
      {
        id: 'eng-001',
        name: 'Electrical Engineering',
        code: 'EE401',
        description: 'Bachelor of Engineering in Electrical Engineering',
        duration: '5 years',
        requirements: 'Mathematics, Physics, Chemistry',
        institution: { name: 'National University of Lesotho' },
        status: 'active'
      }
    ];
    
    res.json({ 
      success: true, 
      courses: mockCourses 
    });
    
  } catch (error) {
    console.error('MOCK Courses fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch courses' 
    });
  }
});

// Mock applications storage
const mockApplications = [];

// Apply for course - MOCK
router.post('/apply', auth, async (req, res) => {
  try {
    const { courseId, institutionId } = req.body;
    
    console.log('MOCK: Applying for course:', courseId, 'institution:', institutionId);
    
    // Check application limits (max 2 per institution)
    const userApps = mockApplications.filter(app => 
      app.studentId === req.user.id && app.institutionId === institutionId
    );
    
    if (userApps.length >= 2) {
      return res.status(400).json({
        success: false,
        error: 'Maximum 2 applications per institution allowed'
      });
    }
    
    // Check if already applied
    const existingApp = mockApplications.find(app => 
      app.studentId === req.user.id && app.courseId === courseId
    );
    
    if (existingApp) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied to this course'
      });
    }
    
    // Create mock application
    const application = {
      id: 'app-' + Date.now(),
      studentId: req.user.id,
      courseId: courseId,
      institutionId: institutionId,
      status: 'pending',
      applicationDate: new Date(),
      createdAt: new Date()
    };
    
    mockApplications.push(application);
    
    res.json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: application.id
    });
    
  } catch (error) {
    console.error('MOCK Application error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit application'
    });
  }
});

// Get student applications - MOCK
router.get('/applications', auth, async (req, res) => {
  try {
    const userApplications = mockApplications.filter(app => 
      app.studentId === req.user.id
    );
    
    res.json({
      success: true,
      applications: userApplications
    });
    
  } catch (error) {
    console.error('MOCK Applications fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch applications'
    });
  }
});

// Upload documents - MOCK
router.post('/documents', auth, async (req, res) => {
  try {
    const { documents } = req.body;
    
    console.log('MOCK: Uploading documents:', documents);
    
    // Store documents in mock student
    if (!mockStudents[req.user.id].documents) {
      mockStudents[req.user.id].documents = [];
    }
    
    mockStudents[req.user.id].documents.push(...documents);
    mockStudents[req.user.id].documentsUpdatedAt = new Date();
    
    res.json({
      success: true,
      message: 'Documents uploaded successfully!'
    });
    
  } catch (error) {
    console.error('MOCK Documents upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload documents'
    });
  }
});

// Get job postings - MOCK
router.get('/jobs', auth, async (req, res) => {
  try {
    const mockJobs = [
      {
        id: 'job-001',
        title: 'Junior Software Developer',
        company: 'Tech Solutions Lesotho',
        location: 'Maseru',
        type: 'Full-time',
        salary: 'M8,000 - M12,000',
        description: 'We are looking for a passionate Junior Software Developer to design, develop and implement software solutions.',
        requirements: 'BSc in Computer Science, Knowledge of JavaScript, React, Node.js',
        qualifications: 'Computer Science or related field',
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
        description: 'Entry-level business analyst position for recent graduates.',
        requirements: 'Business degree, Analytical skills, Communication skills',
        qualifications: 'Business Administration or related field',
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
        description: 'Provide technical support and maintain IT systems.',
        requirements: 'IT Diploma, Troubleshooting skills, Customer service',
        qualifications: 'Information Technology or related field',
        postedDate: new Date(),
        status: 'active'
      }
    ];
    
    res.json({
      success: true,
      jobs: mockJobs
    });
    
  } catch (error) {
    console.error('MOCK Jobs fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs'
    });
  }
});

module.exports = router;