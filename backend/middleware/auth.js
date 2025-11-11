const admin = require('firebase-admin');

const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false,
        error: 'No token, authorization denied' 
      });
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Add user to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      userType: decodedToken.userType || 'student' // Default to student if not specified
    };

    if (!req.user.uid) {
      return res.status(401).json({ 
        success: false,
        error: 'Invalid token: missing user ID' 
      });
    }

    console.log('Authenticated user:', req.user.uid, req.user.email);
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        error: 'Token expired, please login again'
      });
    }
    
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({
        success: false,
        error: 'Token revoked, please login again'
      });
    }

    res.status(401).json({
      success: false,
      error: 'Token is not valid'
    });
  }
};

module.exports = auth;