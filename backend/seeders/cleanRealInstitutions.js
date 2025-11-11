const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

const cleanAndCreateRealInstitutions = async () => {
  console.log('Cleaning database and creating real institutions...');

  try {
    // Delete all existing institutions
    const institutionsSnapshot = await db.collection('institutions').get();
    const deletePromises = institutionsSnapshot.docs.map(doc => doc.ref.delete());
    await Promise.all(deletePromises);
    console.log('Deleted all existing institutions');

    // Create real institutions with proper data
    const realInstitutions = [
      {
        id: 'nul',
        name: 'National University of Lesotho',
        description: 'A leading African university nurturing thought leaders through knowledge creation and community engagement.',
        backgroundImage: '/images/nul-campus.jpg',
        contactEmail: 'admissions@nul.ls',
        website: 'https://www.nul.ls',
        phone: '+266 2231 4060',
        address: 'Roma, Maseru, Lesotho',
        logo: '/images/nul-logo.png',
        prospectus: '/documents/nul-prospectus.pdf',
        admissionsOpen: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      },
      {
        id: 'limkokwing',
        name: 'Limkokwing University of Creative Technology',
        description: 'Innovative university specializing in creative technology, design, and multimedia education.',
        backgroundImage: '/images/limkokwing-campus.jpg',
        contactEmail: 'info@limkokwing.ls',
        website: 'https://www.limkokwing.ls',
        phone: '+266 2231 5767',
        address: 'Maseru Central, Lesotho',
        logo: '/images/limkokwing-logo.png',
        prospectus: '/documents/limkokwing-prospectus.pdf',
        admissionsOpen: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }
    ];

    // Add real institutions to database
    for (const institution of realInstitutions) {
      await db.collection('institutions').doc(institution.id).set({
        name: institution.name,
        description: institution.description,
        backgroundImage: institution.backgroundImage,
        contactEmail: institution.contactEmail,
        website: institution.website,
        phone: institution.phone,
        address: institution.address,
        logo: institution.logo,
        prospectus: institution.prospectus,
        admissionsOpen: institution.admissionsOpen,
        createdAt: institution.createdAt
      });
      console.log(`Created institution: ${institution.name}`);
    }

    // Delete all existing courses (clean slate)
    const coursesSnapshot = await db.collection('courses').get();
    const deleteCoursesPromises = coursesSnapshot.docs.map(doc => doc.ref.delete());
    await Promise.all(deleteCoursesPromises);
    console.log('Deleted all existing courses');

    // Delete all existing faculties
    const facultiesSnapshot = await db.collection('faculties').get();
    const deleteFacultiesPromises = facultiesSnapshot.docs.map(doc => doc.ref.delete());
    await Promise.all(deleteFacultiesPromises);
    console.log('Deleted all existing faculties');

    console.log('Database cleaned successfully! Only real institutions remain.');
    
  } catch (error) {
    console.error('Error cleaning database:', error);
  }
};

if (require.main === module) {
  cleanAndCreateRealInstitutions().then(() => {
    console.log('Process completed');
    process.exit(0);
  });
}

module.exports = cleanAndCreateRealInstitutions;