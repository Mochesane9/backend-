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
const db = admin.firestore();

const seedInstitutionUsers = async () => {
  console.log('Creating institution user accounts...');

  const institutions = [
    {
      email: 'nul@careers.ls',
      password: 'NUL123456',
      name: 'National University of Lesotho',
      institutionId: 'nul'
    },
    {
      email: 'lerotholi@careers.ls',
      password: 'Lerotholi123456',
      name: 'Lerotholi Polytechnic',
      institutionId: 'lerotholi'
    },
    {
      email: 'limkokwing@careers.ls',
      password: 'Limkokwing123456',
      name: 'Limkokwing University of Creative Technology', 
      institutionId: 'limkokwing'
    },
    {
      email: 'botho@careers.ls',
      password: 'Botho123456',
      name: 'Botho University',
      institutionId: 'botho'
    }
  ];

  for (const institution of institutions) {
    try {
      // Create user in Firebase Authentication
      const userRecord = await auth.createUser({
        email: institution.email,
        password: institution.password,
        displayName: institution.name,
        emailVerified: true
      });

      // Add user data to Firestore with institutionId
      await db.collection('users').doc(userRecord.uid).set({
        email: institution.email,
        userType: 'institute',
        name: institution.name,
        institutionId: institution.institutionId,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`✅ Created institution user: ${institution.name}`);
      console.log(`   Email: ${institution.email}`);
      console.log(`   Password: ${institution.password}`);
      
    } catch (error) {
      if (error.code === 'auth/email-already-exists') {
        console.log(`⚠️  ${institution.name} already exists`);
      } else {
        console.log(`❌ ${institution.name} error:`, error.message);
      }
    }
  }
};

if (require.main === module) {
  seedInstitutionUsers().then(() => {
    console.log('Institution user creation completed');
    process.exit(0);
  });
}

module.exports = seedInstitutionUsers;