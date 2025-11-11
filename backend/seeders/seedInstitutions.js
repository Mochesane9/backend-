const admin = require('firebase-admin');
const path = require('path');

// Get the path to serviceAccountKey.json in the backend folder
const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://career-guidance-platform-6c46a.firebaseio.com'
  });
}

const auth = admin.auth();
const db = admin.firestore();

const seedInstitutions = async () => {
  const institutions = [
    {
      email: 'limkokwing@careers.ls',
      password: 'Limkokwing123', 
      name: 'Limkokwing University of Creative Technology',
      userType: 'institute'
    },
    {
      email: 'bothouniversity@careers.ls',
      password: 'Botho123',
      name: 'Botho University', 
      userType: 'institute'
    },
    {
      email: 'nul@careers.ls',
      password: 'NUL123',
      name: 'National University of Lesotho',
      userType: 'institute'
    },
    {
      email: 'lerotholi@careers.ls', 
      password: 'Lerotholi123',
      name: 'Lerotholi Polytechnic',
      userType: 'institute'
    }
  ];

  console.log('Starting to seed institutions...');

  for (const institution of institutions) {
    try {
      // Create user in Firebase Authentication
      const userRecord = await auth.createUser({
        email: institution.email,
        password: institution.password,
        displayName: institution.name
      });

      // Add user data to Firestore
      await db.collection('users').doc(userRecord.uid).set({
        email: institution.email,
        userType: institution.userType,
        name: institution.name,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`✅ Created: ${institution.name}`);
    } catch (error) {
      console.log(`❌ ${institution.name} error:`, error.message);
    }
  }
};

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedInstitutions().then(() => {
    console.log('Seeding completed');
    process.exit(0);
  }).catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
}

module.exports = seedInstitutions;