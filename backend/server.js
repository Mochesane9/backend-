const express = require('express');
const cors = require('cors');
const { db } = require('./config/firebase');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const instituteRoutes = require('./routes/institute');
const studentRoutes = require('./routes/student');
const companyRoutes = require('./routes/company');
const notificationRoutes = require('./routes/notifications');
const verificationRoutes = require('./routes/verification'); // ADD THIS LINE
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/institute', instituteRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/verification', verificationRoutes); // ADD THIS LINE

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Career Guidance Platform API is running!' });
});

// Test Firebase connection
app.get('/test-firebase', async (req, res) => {
  try {
    if (!db) {
      return res.json({ message: 'Firebase not configured yet - server is ready for setup!' });
    }
    const testRef = db.collection('test');
    await testRef.add({ message: 'Firebase connection test', timestamp: new Date() });
    res.json({ message: 'Firebase connected successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Firebase connection failed', details: error.message });
  }
});

// Start server with error handling
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

server.on('error', (error) => {
  console.log('Server error:', error);
});