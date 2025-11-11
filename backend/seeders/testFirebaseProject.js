const admin = require('firebase-admin');
const path = require('path');

console.log('Testing Firebase Project Connection...');

try {
  const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));
  console.log('Project ID:', serviceAccount.project_id);
  console.log('Client Email:', serviceAccount.client_email);
  
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`
    });
  }
  
  // Test Firestore connection
  const db = admin.firestore();
  const testDoc = await db.collection('test').doc('connection').get();
  console.log('✅ Firestore connection successful');
  
  // Test Auth connection
  const auth = admin.auth();
  console.log('✅ Auth service initialized');
  
} catch (error) {
  console.log('❌ Error:', error.message);
}