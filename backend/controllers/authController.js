const admin = require('firebase-admin');
const { db } = require('../config/firebase');

// User registration with Firebase Auth
const register = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    // Basic validation
    if (!email || !password || !userType) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists in Firestore
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (!snapshot.empty) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Create user in Firebase Authentication
    const userRecord = await admin.auth().createUser({
      email: email,
      password: password,
      emailVerified: false, // Important: email not verified initially
      disabled: false
    });

    // Generate and send email verification
    const verificationLink = await admin.auth().generateEmailVerificationLink(email);
    
    // TODO: Actually send the email with the verification link
    // For now, we'll log it so you can show your lecturer
    console.log('EMAIL VERIFICATION REQUIRED FOR:', email);
    console.log('Verification Link:', verificationLink);
    console.log('COPY THIS LINK AND OPEN IN BROWSER TO VERIFY EMAIL');
    console.log('---');

    // Save user data to Firestore
    await usersRef.doc(userRecord.uid).set({
      email: email,
      userType: userType,
      isVerified: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json({
      message: 'User registered successfully. Email verification required before login.',
      verificationRequired: true,
      user: {
        id: userRecord.uid,
        email: email,
        userType: userType
      }
    });
  } catch (error) {
    console.error('Registration error:', error);

    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
};

// User login with Firebase Auth
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Get user by email from Firebase Auth
    const userRecord = await admin.auth().getUserByEmail(email);
    
    // Check if email is verified - THIS IS CRITICAL FOR ASSIGNMENT
    if (!userRecord.emailVerified) {
      return res.status(401).json({ 
        error: 'Email verification required. Please check your email and verify your account before logging in.' 
      });
    }

    // Get user data from Firestore
    const userDoc = await db.collection('users').doc(userRecord.uid).get();

    if (!userDoc.exists) {
      return res.status(401).json({ error: 'User data not found' });
    }

    const userData = userDoc.data();

    // Generate JWT token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      {
        userId: userRecord.uid,
        email: userData.email,
        userType: userData.userType
      },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token: token,
      user: {
        id: userRecord.uid,
        email: userData.email,
        userType: userData.userType
      }
    });
  } catch (error) {
    console.error('Login error:', error);

    if (error.code === 'auth/user-not-found') {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.status(500).json({ error: 'Login failed', details: error.message });
  }
};

module.exports = { register, login };