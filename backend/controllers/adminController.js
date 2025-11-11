const { db } = require('../config/firebase');
const bcrypt = require('bcryptjs');
const adminService = require('../services/adminService');

// Get comprehensive system statistics
const getStatistics = async (req, res) => {
  try {
    const stats = await adminService.getSystemStatistics();
    res.json({ 
      success: true,
      statistics: stats 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to get system statistics', 
      details: error.message 
    });
  }
};

// Get all institutions with advanced filtering
const getInstitutions = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    if (page || limit || status || search) {
      const institutions = await adminService.getInstitutions({ 
        page: parseInt(page), 
        limit: parseInt(limit), 
        status, 
        search 
      });
      res.json({ 
        success: true,
        ...institutions 
      });
    } else {
      const institutionsRef = db.collection('users');
      const snapshot = await institutionsRef.where('userType', '==', 'institute').get();

      const institutions = [];
      snapshot.forEach(doc => {
        institutions.push({
          id: doc.id,
          ...doc.data()
        });
      });

      res.json({ 
        success: true,
        institutions,
        totalCount: institutions.length
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to get institutions', 
      details: error.message 
    });
  }
};

// Manage institution status professionally
const manageInstitution = async (req, res) => {
  try {
    const { institutionId, action, reason } = req.body;

    if (!institutionId || !action) {
      return res.status(400).json({ 
        success: false,
        error: 'Institution ID and action are required' 
      });
    }

    const result = await adminService.manageInstitution(institutionId, action, reason);
    
    res.json({ 
      success: true,
      message: `Institution ${action} successfully`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to manage institution', 
      details: error.message 
    });
  }
};

// Get all companies with advanced filtering
const getCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    if (page || limit || status || search) {
      const companies = await adminService.getCompanies({ 
        page: parseInt(page), 
        limit: parseInt(limit), 
        status, 
        search 
      });
      res.json({ 
        success: true,
        ...companies 
      });
    } else {
      const companiesRef = db.collection('users');
      const snapshot = await companiesRef.where('userType', '==', 'company').get();

      const companies = [];
      snapshot.forEach(doc => {
        companies.push({
          id: doc.id,
          ...doc.data()
        });
      });

      res.json({ 
        success: true,
        companies,
        totalCount: companies.length
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to get companies', 
      details: error.message 
    });
  }
};

// Manage company status professionally
const manageCompany = async (req, res) => {
  try {
    const { companyId, action, reason } = req.body;

    if (!companyId || !action) {
      return res.status(400).json({ 
        success: false,
        error: 'Company ID and action are required' 
      });
    }

    const result = await adminService.manageCompany(companyId, action, reason);
    
    res.json({ 
      success: true,
      message: `Company ${action} successfully`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to manage company', 
      details: error.message 
    });
  }
};

// Get comprehensive system reports
const getReports = async (req, res) => {
  try {
    const { type } = req.query;
    
    if (type) {
      const reports = await adminService.generateReports(type);
      res.json({ 
        success: true,
        reports 
      });
    } else {
      const [recentUsers, recentApplications, recentJobs] = await Promise.all([
        db.collection('users')
          .orderBy('createdAt', 'desc')
          .limit(10)
          .get(),
        db.collection('applications')
          .orderBy('applicationDate', 'desc')
          .limit(10)
          .get(),
        db.collection('jobs')
          .orderBy('createdAt', 'desc')
          .limit(10)
          .get()
      ]);

      const reports = {
        recentUsers: recentUsers.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        recentApplications: recentApplications.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        recentJobs: recentJobs.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      };

      res.json({ 
        success: true,
        reports 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Failed to get reports', 
      details: error.message 
    });
  }
};

// Get system logs and activities
const getSystemLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const logs = await adminService.getSystemLogs({ 
      page: parseInt(page), 
      limit: parseInt(limit) 
    });
    res.json({
      success: true,
      ...logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get system logs',
      details: error.message
    });
  }
};

// Create new admin account professionally
const createAdmin = async (req, res) => {
  try {
    const { email, password, fullName, role, department } = req.body;

    // Validate required fields
    if (!email || !password || !fullName) {
      return res.status(400).json({ 
        success: false,
        error: 'Email, password, and full name are required' 
      });
    }

    // Check if user has admin privileges
    if (req.user.userType !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'Only administrators can create admin accounts' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email format' 
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if admin already exists
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (!snapshot.empty) {
      return res.status(400).json({ 
        success: false,
        error: 'Admin account already exists with this email' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user with comprehensive data
    const adminData = {
      email: email.toLowerCase(),
      password: hashedPassword,
      userType: 'admin',
      fullName: fullName.trim(),
      role: role || 'Admin',
      department: department || 'System Administration',
      isActive: true,
      isApproved: true,
      isVerified: true,
      createdBy: req.user.userId,
      createdByEmail: req.user.email,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLogin: null,
      loginAttempts: 0,
      permissions: [
        'manage_users',
        'manage_institutions', 
        'manage_companies',
        'view_reports',
        'system_monitoring'
      ],
      profile: {
        phone: '',
        address: '',
        avatar: ''
      },
      security: {
        lastPasswordChange: new Date(),
        twoFactorEnabled: false
      }
    };

    const result = await usersRef.add(adminData);

    // Log the admin creation
    await db.collection('adminLogs').add({
      action: 'admin_created',
      targetId: result.id,
      targetEmail: adminData.email,
      performedBy: req.user.userId,
      performedByEmail: req.user.email,
      timestamp: new Date(),
      details: `Created admin account for ${fullName} with role ${adminData.role}`
    });

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      admin: {
        id: result.id,
        email: adminData.email,
        fullName: adminData.fullName,
        role: adminData.role,
        department: adminData.department,
        createdAt: adminData.createdAt
      }
    });

  } catch (error) {
    console.error('Admin creation error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create admin account', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get all admin users professionally
const getAdmins = async (req, res) => {
  try {
    const usersRef = db.collection('users');
    const snapshot = await usersRef
      .where('userType', '==', 'admin')
      .orderBy('createdAt', 'desc')
      .get();

    const admins = [];
    
    for (const doc of snapshot.docs) {
      const adminData = doc.data();
      
      // Get creator info if available
      let createdByInfo = 'System';
      if (adminData.createdBy) {
        const creatorDoc = await usersRef.doc(adminData.createdBy).get();
        if (creatorDoc.exists) {
          createdByInfo = creatorDoc.data().fullName || creatorDoc.data().email;
        }
      }

      admins.push({
        id: doc.id,
        email: adminData.email,
        fullName: adminData.fullName,
        role: adminData.role,
        department: adminData.department,
        status: adminData.isActive ? 'active' : 'suspended',
        lastLogin: adminData.lastLogin ? new Date(adminData.lastLogin).toLocaleDateString() : 'Never',
        createdAt: adminData.createdAt ? new Date(adminData.createdAt).toLocaleDateString() : 'Unknown',
        createdBy: createdByInfo,
        phone: adminData.profile?.phone || 'Not set',
        isVerified: adminData.isVerified || false
      });
    }

    res.json({
      success: true,
      admins,
      totalCount: admins.length,
      activeCount: admins.filter(admin => admin.status === 'active').length
    });

  } catch (error) {
    console.error('Get admins error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch admin users', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete admin account professionally
const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.body;

    if (!adminId) {
      return res.status(400).json({ 
        success: false,
        error: 'Admin ID is required' 
      });
    }

    // Prevent self-deletion
    if (adminId === req.user.userId) {
      return res.status(400).json({ 
        success: false,
        error: 'You cannot delete your own account' 
      });
    }

    const adminRef = db.collection('users').doc(adminId);
    const adminDoc = await adminRef.get();

    if (!adminDoc.exists) {
      return res.status(404).json({ 
        success: false,
        error: 'Admin account not found' 
      });
    }

    const adminData = adminDoc.data();

    // Prevent deletion of primary admin accounts
    if (adminData.role === 'Super Admin' && adminData.email === 'admin@careerguidance.ls') {
      return res.status(403).json({ 
        success: false,
        error: 'Cannot delete primary system administrator' 
      });
    }

    // Log before deletion
    await db.collection('adminLogs').add({
      action: 'admin_deleted',
      targetId: adminId,
      targetEmail: adminData.email,
      targetName: adminData.fullName,
      performedBy: req.user.userId,
      performedByEmail: req.user.email,
      timestamp: new Date(),
      details: `Deleted admin account for ${adminData.fullName} (${adminData.email})`
    });

    await adminRef.delete();

    res.json({
      success: true,
      message: 'Admin account deleted successfully',
      deletedAdmin: {
        email: adminData.email,
        fullName: adminData.fullName
      }
    });

  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to delete admin account', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update admin account
const updateAdmin = async (req, res) => {
  try {
    const { adminId, updates } = req.body;

    if (!adminId || !updates) {
      return res.status(400).json({ 
        success: false,
        error: 'Admin ID and updates are required' 
      });
    }

    const adminRef = db.collection('users').doc(adminId);
    const adminDoc = await adminRef.get();

    if (!adminDoc.exists) {
      return res.status(404).json({ 
        success: false,
        error: 'Admin account not found' 
      });
    }

    const updateData = {
      ...updates,
      updatedAt: new Date()
    };

    await adminRef.update(updateData);

    // Log the update
    await db.collection('adminLogs').add({
      action: 'admin_updated',
      targetId: adminId,
      performedBy: req.user.userId,
      performedByEmail: req.user.email,
      timestamp: new Date(),
      details: `Updated admin account: ${JSON.stringify(updates)}`
    });

    res.json({
      success: true,
      message: 'Admin account updated successfully',
      admin: {
        id: adminId,
        ...updateData
      }
    });

  } catch (error) {
    console.error('Update admin error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update admin account', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get admin activity logs
const getAdminLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, adminId, action } = req.query;
    
    let query = db.collection('adminLogs').orderBy('timestamp', 'desc');
    
    if (adminId) {
      query = query.where('performedBy', '==', adminId);
    }
    
    if (action) {
      query = query.where('action', '==', action);
    }

    const snapshot = await query.get();
    const logs = [];
    
    snapshot.forEach(doc => {
      logs.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedLogs = logs.slice(startIndex, endIndex);

    res.json({
      success: true,
      logs: paginatedLogs,
      totalCount: logs.length,
      totalPages: Math.ceil(logs.length / limit),
      currentPage: parseInt(page)
    });

  } catch (error) {
    console.error('Get admin logs error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch admin logs', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getStatistics,
  getInstitutions,
  manageInstitution,
  getCompanies,
  manageCompany,
  getReports,
  getSystemLogs,
  createAdmin,
  getAdmins,
  deleteAdmin,
  updateAdmin,
  getAdminLogs
};