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

const seedInstitutionData = async () => {
  console.log('Starting to seed institution data...');
  
  const institutionsData = [
    {
      id: 'nul',
      name: 'National University of Lesotho',
      description: 'A leading African university nurturing thought leaders through knowledge creation and community engagement.',
      backgroundImage: '/images/nul-campus.jpg',
      contactEmail: 'admissions@nul.ls',
      website: 'www.nul.ls',
      faculties: [
        {
          name: 'Faculty of Agriculture',
          courses: [
            'Bachelor of Science in Agriculture',
            'Bachelor of Science in Agriculture (Agricultural Economics)',
            'Bachelor of Science in Agriculture (Agricultural Extension)',
            'Bachelor of Science in Agriculture (Animal Science)',
            'Bachelor of Science in Agriculture (Crop Science)',
            'Bachelor of Science in Agriculture (Soil Science)',
            'Bachelor of Science in Range Resources and Ecology Management',
            'Bachelor of Science in Consumer Science'
          ]
        },
        {
          name: 'Faculty of Education',
          courses: [
            'Diploma in Agricultural Education',
            'Bachelor of Education',
            'Bachelor of Special Education',
            'Bachelor of Science in Education',
            'Bachelor of Education (Primary)'
          ]
        },
        {
          name: 'Faculty of Health Sciences',
          courses: [
            'Bachelor of Science in Nursing and Midwifery',
            'Bachelor of Nursing Science',
            'Bachelor of Pharmacy (Honours)',
            'Bachelor of Science in Environmental Health',
            'Bachelor of Science in Nutrition'
          ]
        },
        {
          name: 'Faculty of Humanities',
          courses: [
            'Diploma in Spiritual Care and Counseling',
            'Diploma in Applied Philosophy and Public Ethics',
            'Bachelor of Arts in Humanities',
            'Bachelor of Arts in Spiritual Care and Counseling',
            'B.A. Practical Philosophy and Applied Ethics',
            'B.A. Library and Information Studies',
            'Bachelor of Journalism & Media Studies'
          ]
        },
        {
          name: 'Faculty of Law',
          courses: [
            'Bachelor of Laws (LL.B.) - 5 Year Programme',
            'Bachelor of Laws (LL.B.) - 3 Year Programme', 
            'Bachelor of Laws (LL.B.) - 2 Year Programme',
            'Certificate of Proficiency in Insurance'
          ]
        },
        {
          name: 'Faculty of Science & Technology',
          courses: [
            'Bachelor of Science - General',
            'Bachelor of Science in Biology',
            'Bachelor of Science in Biotechnology',
            'Bachelor of Science in Chemistry',
            'Bachelor of Science in Chemical Technology',
            'Bachelor of Science in Computer Science',
            'Bachelor of Engineering in Computer Systems and Networks',
            'Bachelor of Science in Environmental Sciences',
            'Bachelor of Science in Mathematics',
            'Bachelor of Science in Physics',
            'Bachelor of Science in Electronics',
            'Bachelor of Engineering in Electronics',
            'Bachelor of Science in Statistics',
            'Bachelor of Science in Information Systems',
            'Bachelor of Urban and Regional Planning',
            'Bachelor of Science in Human Geography'
          ]
        },
        {
          name: 'Faculty of Social Sciences',
          courses: [
            'Bachelor of Commerce in Accounting and Finance',
            'Bachelor of Commerce in Marketing',
            'Bachelor of Commerce in Human Resources Management',
            'Bachelor of Arts in Economics',
            'Bachelor of Arts in Sociology',
            'Bachelor of Social Work',
            'Bachelor of Arts in Public Administration',
            'Bachelor of Arts in Political Science',
            'Bachelor of Arts in Demography and Statistics'
          ]
        },
        {
          name: 'Institute of Extra Mural Studies',
          courses: [
            'Diploma in Adult Education',
            'Bachelor of Education in Adult Education',
            'Diploma in Management',
            'Bachelor of Arts in Business and Entrepreneurship',
            'Diploma in Mass Communication'
          ]
        }
      ]
    },
    {
      id: 'lerotholi',
      name: 'Lerotholi Polytechnic',
      description: 'Premier technical and vocational education institution offering engineering, business and built environment programs.',
      backgroundImage: '/images/lerotholi-campus.jpg',
      contactEmail: 'admissions@lp.ac.ls',
      website: 'www.lp.ac.ls',
      faculties: [
        {
          name: 'School of Enterprise and Management',
          courses: [
            'Diploma in Business Management',
            'Diploma in Hospitality Management',
            'Diploma in Marketing Management',
            'Diploma in Administrative Information Management',
            'Diploma in Tourism Management'
          ]
        },
        {
          name: 'School of Engineering and Technology',
          courses: [
            'Bachelor of Engineering Technology - Computer Engineering',
            'Bachelor of Engineering Technology - Electronics and Telecommunications',
            'Bachelor of Engineering Technology - Power Systems Engineering',
            'Diploma in Mechanical Engineering'
          ]
        },
        {
          name: 'School of the Built Environment',
          courses: [
            'Bachelor of Engineering in Irrigation and Drainage',
            'Diploma in Civil Engineering',
            'Diploma in Construction Management',
            'Diploma in Water & Environmental Engineering'
          ]
        },
        {
          name: 'Artisan Training Institute',
          courses: [
            'Certificate in Automotive',
            'Certificate in Bricklaying and Plastering',
            'Certificate in Carpentry and Joinery',
            'Certificate in Electrical Installation',
            'Certificate in Fitting and Machining',
            'Certificate in Panel Beating and Spray Painting',
            'Certificate in Plumbing and Sheet Metal Work',
            'Certificate in Dressmaking',
            'Certificate in Tailoring'
          ]
        }
      ]
    },
    {
      id: 'limkokwing',
      name: 'Limkokwing University of Creative Technology',
      description: 'Innovative university specializing in creative technology, design, and multimedia education.',
      backgroundImage: '/images/limkokwing-campus.jpg',
      contactEmail: 'info@limkokwing.ls',
      website: 'www.limkokwing.ls',
      faculties: [
        {
          name: 'Faculty of Design Innovation',
          courses: [
            'Diploma in Graphic Advertising',
            'Diploma in Fashion and Apparel Design'
          ]
        },
        {
          name: 'Faculty of Architecture and the Built Environment',
          courses: [
            'BA in Architectural Studies',
            'Diploma in Architectural Technology'
          ]
        },
        {
          name: 'Faculty of Creativity in Tourism and Hospitality',
          courses: [
            'BA in Tourism Management',
            'Diploma in Tourism Management'
          ]
        },
        {
          name: 'Faculty of Communication, Media and Broadcasting',
          courses: [
            'BA in Professional Communication',
            'Diploma in Broadcasting and Film Production'
          ]
        },
        {
          name: 'Faculty of Business and Globalization',
          courses: [
            'B.Bus in International Business',
            'Diploma in Business Management'
          ]
        },
        {
          name: 'Faculty of Information and Communication Technology',
          courses: [
            'BSc in Software Engineering with Multimedia',
            'Diploma in Multimedia and Software Engineering'
          ]
        }
      ]
    },
    {
      id: 'botho',
      name: 'Botho University',
      description: 'Leading private university offering quality education in business, computing and entrepreneurship.',
      backgroundImage: '/images/botho-campus.jpg',
      contactEmail: 'admissions@botho.ac.ls',
      website: 'www.botho.ac.ls',
      faculties: [
        {
          name: 'Faculty of Business and Accounting',
          courses: [
            'Bachelor of Business Administration',
            'Bachelor of Accounting',
            'Diploma in Business Management',
            'Diploma in Accounting'
          ]
        },
        {
          name: 'Faculty of Computing',
          courses: [
            'Bachelor of Science in Computing',
            'Bachelor of Information Systems',
            'Diploma in Information Technology',
            'Diploma in Software Engineering'
          ]
        },
        {
          name: 'Faculty of Hospitality and Tourism',
          courses: [
            'Bachelor of Hospitality Management',
            'Bachelor of Tourism Management',
            'Diploma in Hospitality Management',
            'Diploma in Tourism Management'
          ]
        },
        {
          name: 'Faculty of Health and Education',
          courses: [
            'Bachelor of Public Health',
            'Bachelor of Education',
            'Diploma in Primary Education',
            'Diploma in Public Health'
          ]
        }
      ]
    }
  ];

  try {
    for (const institution of institutionsData) {
      console.log(`Processing ${institution.name}...`);
      
      // Add institution document
      await db.collection('institutions').doc(institution.id).set({
        name: institution.name,
        description: institution.description,
        backgroundImage: institution.backgroundImage,
        contactEmail: institution.contactEmail,
        website: institution.website,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Add faculties and courses
      for (const faculty of institution.faculties) {
        const facultyRef = await db.collection('institutions').doc(institution.id)
          .collection('faculties').add({
            name: faculty.name,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        
        // Add courses for this faculty
        for (const courseName of faculty.courses) {
          await facultyRef.collection('courses').add({
            name: courseName,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
        
        console.log(`  - Added faculty: ${faculty.name} with ${faculty.courses.length} courses`);
      }
      
      console.log(`✅ Completed: ${institution.name}`);
    }
    
    console.log('🎉 All institution data seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
};

if (require.main === module) {
  seedInstitutionData().then(() => {
    console.log('Data seeding completed');
    process.exit(0);
  });
}

module.exports = seedInstitutionData;