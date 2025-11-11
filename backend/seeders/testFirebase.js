const admin = require('firebase-admin');
const path = require('path');

console.log('Testing Firebase Admin connection...');

try {
  const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));
  console.log('✅ Service account loaded');
  
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: 'https://career-guidance-platform-6c46a.firebaseio.com'
    });
    console.log('✅ Firebase Admin initialized');
  }
  
  console.log('✅ Firebase setup successful');
} catch (error) {
  console.log('❌ Error:', error.message);
}