const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://career-guidance-platform-6c46a.firebaseio.com'
  });
}

const db = admin.firestore();

const cleanFakeData = async () => {
  console.log('Cleaning fake data but keeping real institutions...');

  try {
    // Keep only these real institution IDs
    const realInstitutionIds = ['nul', 'limkokwing'];
    
    // Get all institutions
    const institutionsSnapshot = await db.collection('institutions').get();
    
    // Delete only fake institutions (not in our real list)
    const deletePromises = [];
    
    institutionsSnapshot.docs.forEach(doc => {
      if (!realInstitutionIds.includes(doc.id)) {
        console.log(`Deleting fake institution: ${doc.id}`);
        deletePromises.push(doc.ref.delete());
      } else {
        console.log(`Keeping real institution: ${doc.id} - ${doc.data().name}`);
      }
    });

    await Promise.all(deletePromises);

    // Ensure real institutions have proper data
    const realInstitutionsData = {
      'nul': {
        name: 'National University of Lesotho',
        description: 'A leading African university nurturing thought leaders through knowledge creation and community engagement.',
        backgroundImage: '/images/nul-campus.jpg',
        contactEmail: 'admissions@nul.ls',
        website: 'www.nul.ls',
        phone: '+266 2231 4060',
        address: 'Roma, Maseru, Lesotho',
        logo: '/images/nul-logo.png',
        prospectus: '/prospectus/nul-prospectus.pdf',
        admissionsOpen: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      },
      'limkokwing': {
        name: 'Limkokwing University of Creative Technology',
        description: 'Innovative university specializing in creative technology, design, and multimedia education.',
        backgroundImage: '/images/limkokwing-campus.jpg',
        contactEmail: 'info@limkokwing.ls',
        website: 'www.limkokwing.ls', 
        phone: '+266 2231 5767',
        address: 'Maseru Central, Lesotho',
        logo: '/images/limkokwing-logo.png',
        prospectus: '/prospectus/limkokwing-prospectus.pdf',
        admissionsOpen: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }
    };

    // Update real institutions with proper data
    for (const [institutionId, institutionData] of Object.entries(realInstitutionsData)) {
      const institutionRef = db.collection('institutions').doc(institutionId);
      const institutionDoc = await institutionRef.get();
      
      if (institutionDoc.exists) {
        // Update existing institution
        await institutionRef.update(institutionData);
        console.log(`Updated institution: ${institutionData.name}`);
      } else {
        // Create institution if it doesn't exist
        await institutionRef.set(institutionData);
        console.log(`Created institution: ${institutionData.name}`);
      }
    }

    console.log('Fake data cleaned successfully! Real institutions preserved.');
    console.log('System ready for new institution registrations.');
    
  } catch (error) {
    console.error('Error cleaning data:', error);
  }
};

if (require.main === module) {
  cleanFakeData().then(() => {
    console.log('Cleanup process completed');
    process.exit(0);
  });
}

module.exports = cleanFakeData;