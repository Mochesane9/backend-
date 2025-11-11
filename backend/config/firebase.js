const admin = require('firebase-admin');

let db;
let auth;

try {
  const serviceAccount = require('../serviceAccountKey.json');
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://career-guidance-platform-6c46a.firebaseio.com"
  });

  db = admin.firestore();
  auth = admin.auth();
  console.log('✅ Firebase connected successfully');
  
} catch (error) {
  console.log('❌ Firebase connection failed:', error.message);
  db = null;
  auth = null;
}

module.exports = { admin, db, auth };