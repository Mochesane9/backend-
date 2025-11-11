const express = require('express');
const { 
  getProfile,
  updateProfile,
  addFaculty,
  addCourse,
  getApplications,
  updateApplicationStatus
} = require('../controllers/instituteController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all institute routes
router.use(authMiddleware);

// Institute routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/faculties', addFaculty);
router.post('/courses', addCourse);
router.get('/applications', getApplications);
router.put('/applications/status', updateApplicationStatus);

// Test route (remove later)
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Institute routes working!',
    user: req.user 
  });
});

module.exports = router;