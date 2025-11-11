const express = require('express');
const { register, login } = require('../controllers/authController');
const router = express.Router();

// User registration route (POST)
router.post('/register', register);

// User login route (POST)
router.post('/login', login);

// Test routes (GET) for browser testing
router.get('/register', (req, res) => {
  res.json({ message: 'GET - Registration endpoint ready - use POST for actual registration' });
});

router.get('/login', (req, res) => {
  res.json({ message: 'GET - Login endpoint ready - use POST for actual login' });
});

module.exports = router;