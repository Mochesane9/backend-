const express = require('express');
const { admin, db } = require('../config/firebase');
const router = express.Router();

// Email verification endpoint
router.post('/send-verification', async (req, res) => {
  try {
    const { email, uid, name } = req.body;
    
    if (!email || !uid) {
      return res.status(400).json({ error: 'Email and UID are required' });
    }

    // Create verification link
    const verificationLink = `http://localhost:5000/api/verification/verify-email/${uid}`;
    
    console.log(`📧 Verification link for ${email}: ${verificationLink}`);
    
    // Return the link so you can see it in the frontend
    res.json({
      success: true,
      message: 'Verification email sent successfully',
      verificationLink: verificationLink,
      note: 'Click this link to verify your email address',
      userEmail: email,
      userId: uid
    });
    
  } catch (error) {
    console.error('Error sending verification:', error);
    res.status(500).json({ error: 'Failed to send verification email' });
  }
});

// Email verification confirmation endpoint
router.get('/verify-email/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    
    console.log(`Verifying email for user: ${uid}`);

    // Update user email verification status in Firebase Auth
    await admin.auth().updateUser(uid, {
      emailVerified: true
    });

    console.log(`Firebase Auth email verified for: ${uid}`);

    // Also update in Firestore users collection
    if (db) {
      await db.collection('users').doc(uid).update({
        emailVerified: true,
        updatedAt: new Date()
      });

      // Update in institutions collection if exists
      const institutionDoc = await db.collection('institutions').doc(uid).get();
      if (institutionDoc.exists) {
        await db.collection('institutions').doc(uid).update({
          emailVerified: true,
          status: 'active',
          updatedAt: new Date()
        });
      }

      console.log(`Firestore updated for user: ${uid}`);
    }

    res.send(`
      <html>
        <head>
          <title>Email Verified Successfully</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              text-align: center; 
              padding: 50px; 
              background-color: #f8f9fa;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background: white;
              padding: 40px;
              border-radius: 10px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .success { 
              color: #28a745; 
              font-size: 24px;
              margin-bottom: 20px;
            }
            .button { 
              background-color: #007bff; 
              color: white; 
              padding: 12px 24px; 
              text-decoration: none; 
              border-radius: 5px; 
              display: inline-block;
              margin-top: 20px;
              border: none;
              cursor: pointer;
              font-size: 16px;
            }
            .button:hover {
              background-color: #0056b3;
            }
            .info {
              background-color: #e7f3ff;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2 class="success">✓ Email Verified Successfully!</h2>
            <p>Your email address has been successfully verified.</p>
            
            <div class="info">
              <p><strong>You can now:</strong></p>
              <p>• Login to your institute dashboard</p>
              <p>• Access all institute features</p>
              <p>• Manage courses and student applications</p>
            </div>
            
            <a href="http://localhost:3000/login" class="button">Go to Login Page</a>
            <br>
            <a href="http://localhost:3000/institute/dashboard" class="button" style="background-color: #28a745;">Go to Institute Dashboard</a>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(400).send(`
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #dc3545; }
          </style>
        </head>
        <body>
          <h2 class="error">Verification Failed</h2>
          <p>Error: ${error.message}</p>
          <p>Please contact support if this issue persists.</p>
          <a href="http://localhost:3000/login">Return to Login</a>
        </body>
      </html>
    `);
  }
});

// Check verification status
router.get('/check-verification/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    
    const user = await admin.auth().getUser(uid);
    
    res.json({
      emailVerified: user.emailVerified,
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;