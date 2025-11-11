const { db } = require('../config/firebase');
const bcrypt = require('bcrypt');

const addSampleData = async () => {
  try {
    console.log('Adding sample data...');

    // Sample Institutions
    const institutions = [
      {
        email: 'limkokwing@test.com',
        password: await bcrypt.hash('password123', 10),
        userType: 'institute',
        isVerified: true,
        profile: {
          name: 'Limkokwing University',
          description: 'Creative and innovative university',
          phone: '+266 2231 3751',
          address: 'Maseru, Lesotho',
          website: 'https://limkokwing.net/ls',
          logo: ''
        },
        createdAt: new Date()
      },
      {
        email: 'nul@test.com',
        password: await bcrypt.hash('password123', 10),
        userType: 'institute',
        isVerified: true,
        profile: {
          name: 'National University of Lesotho',
          description: 'Premier higher education institution',
          phone: '+266 2231 3601',
          address: 'Roma, Lesotho',
          website: 'https://nul.ls',
          logo: ''
        },
        createdAt: new Date()
      }
    ];

    // Add institutions
    const institutionRefs = [];
    for (const inst of institutions) {
      const ref = await db.collection('users').add(inst);
      institutionRefs.push(ref);
      console.log(`Added institution: ${inst.profile.name}`);
    }

    // Sample Courses for Limkokwing
    const limkokwingId = institutionRefs[0].id;
    const courses = [
      {
        name: 'BSc in Information Technology',
        institutionId: limkokwingId,
        faculty: 'Faculty of ICT',
        duration: '3 years',
        requirements: ['Mathematics', 'English', 'Science'],
        description: 'Comprehensive IT degree program',
        isActive: true,
        createdAt: new Date()
      },
      {
        name: 'BSc in Business Information Technology',
        institutionId: limkokwingId,
        faculty: 'Faculty of Business',
        duration: '3 years',
        requirements: ['Mathematics', 'English', 'Commerce'],
        description: 'Business and IT combined degree',
        isActive: true,
        createdAt: new Date()
      },
      {
        name: 'Diploma in Information Technology',
        institutionId: limkokwingId,
        faculty: 'Faculty of ICT',
        duration: '2 years',
        requirements: ['Mathematics', 'English'],
        description: 'Diploma program in IT',
        isActive: true,
        createdAt: new Date()
      }
    ];

    // Add courses
    const courseRefs = [];
    for (const course of courses) {
      const ref = await db.collection('courses').add(course);
      courseRefs.push(ref);
      console.log(`Added course: ${course.name}`);
    }

    // Sample Company
    const company = {
      email: 'techcompany@test.com',
      password: await bcrypt.hash('password123', 10),
      userType: 'company',
      isVerified: true,
      isApproved: true,
      profile: {
        name: 'Tech Solutions Lesotho',
        description: 'Leading technology company in Lesotho',
        industry: 'Information Technology',
        phone: '+266 2231 4000',
        address: 'Maseru, Lesotho',
        website: 'https://techsolutions.ls',
        logo: ''
      },
      createdAt: new Date()
    };

    const companyRef = await db.collection('users').add(company);
    console.log(`Added company: ${company.profile.name}`);

    console.log('Sample data added successfully!');
    console.log('\nTest credentials:');
    console.log('Institution: limkokwing@test.com / password123');
    console.log('Company: techcompany@test.com / password123');
    
  } catch (error) {
    console.error('Error adding sample data:', error);
  }
};

// Run the script
addSampleData();