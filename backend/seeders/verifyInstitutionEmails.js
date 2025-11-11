const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const auth = admin.auth();

const verifyInstitutionEmails = async () => {
  console.log('Verifying institution emails...');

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
      
      // Update user to verify email
      await auth.updateUser(userRecord.uid, {
        emailVerified: true
      });
      
      console.log(`✅ Email verified: ${email}`);
    } catch (error) {
      console.log(`❌ Error verifying ${email}:`, error.message);
    }
  }
};

if (require.main === module) {
  verifyInstitutionEmails().then(() => {
    console.log('Email verification completed');
    process.exit(0);
  });
}