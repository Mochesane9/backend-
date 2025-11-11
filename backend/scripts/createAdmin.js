const { admin, db } = require('../config/firebase');
const bcrypt = require('bcryptjs');

const createAdminUser = async () => {
  try {
    if (!db) {
      console.log('Firebase not connected');
      return;
    }

    const adminData = {
      email: 'admin@careerguidance.ls',
      password: await bcrypt.hash('Admin123!', 10),
      userType: 'admin',
      fullName: 'System Administrator',
      isActive: true,
      isApproved: true,
      createdAt: new Date(),
      lastLogin: null,
      role: 'super_admin',
      permissions: ['all']
    };

    // Check if admin already exists
    const existingAdmin = await db.collection('users')
      .where('email', '==', 'adminData.email')
      .get();

    if (!existingAdmin.empty) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const result = await db.collection('users').add(adminData);
    
    console.log('Admin user created successfully');
    console.log('Admin ID:', result.id);
    console.log('Email: admin@careerguidance.ls');
    console.log('Password: Admin123!');
    console.log('Please change the password after first login');

  } catch (error) {
    console.log('Error creating admin user:', error.message);
  }
};

// Run the function
createAdminUser();