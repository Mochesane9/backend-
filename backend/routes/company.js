const express = require('express');
const { 
  getProfile,
  updateProfile,
  postJob,
  getJobs,
  getJobApplications,
  updateJobApplicationStatus
} = require('../controllers/companyController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all company routes
router.use(authMiddleware);

// Company routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/jobs', postJob);
router.get('/jobs', getJobs);
router.get('/applications', getJobApplications);
router.put('/applications/status', updateJobApplicationStatus);

// Test route (remove later)
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Company routes working!',
    user: req.user 
  });
});

module.exports = router;