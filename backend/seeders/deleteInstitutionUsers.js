const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const auth = admin.auth();
const db = admin.firestore();

const deleteInstitutionUsers = async () => {
  console.log('Deleting old institution accounts...');

  const institutionEmails = [
    'nul@careers.ls',
    'lerotholi@careers.ls', 
    'limkokwing@careers.ls',
    'botho@careers.ls'
  ];

  for (const email of institutionEmails) {
    try {
      // Get user by email
      const userRecord = await auth.getUserByEmail(email);
      
      // Delete from Firebase Auth
      await auth.deleteUser(userRecord.uid);
      
      // Delete from Firestore
      await db.collection('users').doc(userRecord.uid).delete();
      
      console.log(`✅ Deleted: ${email}`);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        console.log(`⚠️  Not found: ${email}`);
      } else {
        console.log(`❌ Error deleting ${email}:`, error.message);
      }
    }
  }
};

if (require.main === module) {
  deleteInstitutionUsers().then(() => {
    console.log('Cleanup completed');
    process.exit(0);
  });
}