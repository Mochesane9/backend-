const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://career-guidance-platform-6c46a.firebaseio.com'
  });
}

const auth = admin.auth();

const checkUsers = async () => {
  try {
    const listUsersResult = await auth.listUsers();
    console.log('Existing users:');
    listUsersResult.users.forEach(user => {
      console.log(`- ${user.email} (${user.displayName})`);
    });
  } catch (error) {
    console.error('Error listing users:', error);
  }
};

checkUsers();