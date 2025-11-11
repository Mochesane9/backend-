const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const auth = admin.auth();

const checkUsers = async () => {
  try {
    console.log('Checking Firebase Auth users...');
    const listUsersResult = await auth.listUsers();
    
    console.log(`Total users: ${listUsersResult.users.length}`);
    
    listUsersResult.users.forEach(user => {
      console.log('---');
      console.log(`Email: ${user.email}`);
      console.log(`UID: ${user.uid}`);
      console.log(`Email Verified: ${user.emailVerified}`);
      console.log(`Disabled: ${user.disabled}`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
};

checkUsers();