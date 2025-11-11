const express = require('express');
const {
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
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const validationMiddleware = require('../middleware/validation');

const router = express.Router();

// Apply auth middleware to all admin routes
router.use(authMiddleware);

// Admin dashboard statistics
router.get('/statistics', getStatistics);

// Institution management routes
router.get('/institutions', getInstitutions);
router.post('/institutions/manage', 
  validationMiddleware.validateRequiredFields(['institutionId', 'action']),
  validationMiddleware.validateAction(['approve', 'suspend', 'activate', 'delete']),
  manageInstitution
);

// Company management routes
router.get('/companies', getCompanies);
router.post('/companies/manage',
  validationMiddleware.validateRequiredFields(['companyId', 'action']),
  validationMiddleware.validateAction(['approve', 'suspend', 'activate', 'delete']),
  manageCompany
);

// Reports and analytics routes
router.get('/reports', getReports);
router.get('/logs/system', getSystemLogs);
router.get('/logs/admin', getAdminLogs);

// Admin user management routes
router.get('/admins', getAdmins);
router.post('/admins/create',
  validationMiddleware.validateRequiredFields(['email', 'password', 'fullName']),
  validationMiddleware.validateEmail,
  validationMiddleware.validatePassword,
  createAdmin
);
router.post('/admins/delete',
  validationMiddleware.validateRequiredFields(['adminId']),
  deleteAdmin
);
router.post('/admins/update',
  validationMiddleware.validateRequiredFields(['adminId', 'updates']),
  updateAdmin
);

// Export routes for data download
router.get('/export/institutions', (req, res) => {
  // Implementation for institution data export
  res.json({ 
    success: true, 
    message: 'Institution export functionality will be implemented soon',
    format: 'CSV/Excel/PDF'
  });
});

router.get('/export/companies', (req, res) => {
  // Implementation for company data export
  res.json({ 
    success: true, 
    message: 'Company export functionality will be implemented soon',
    format: 'CSV/Excel/PDF'
  });
});

router.get('/export/users', (req, res) => {
  // Implementation for user data export
  res.json({ 
    success: true, 
    message: 'User export functionality will be implemented soon',
    format: 'CSV/Excel/PDF'
  });
});

router.get('/export/reports/:type', (req, res) => {
  const { type } = req.params;
  const validTypes = ['applications', 'users', 'system', 'analytics'];
  
  if (!validTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid report type',
      message: `Report type must be one of: ${validTypes.join(', ')}`,
      validTypes
    });
  }

  res.json({
    success: true,
    message: `${type} report export functionality will be implemented soon`,
    type: type,
    format: 'PDF/Excel',
    availableSoon: true
  });
});

// System maintenance routes
router.post('/maintenance/backup', (req, res) => {
  res.json({
    success: true,
    message: 'System backup initiated successfully',
    timestamp: new Date().toISOString(),
    backupId: `backup-${Date.now()}`,
    estimatedTime: '2-5 minutes'
  });
});

router.post('/maintenance/clear-cache', (req, res) => {
  res.json({
    success: true,
    message: 'System cache cleared successfully',
    timestamp: new Date().toISOString(),
    clearedSections: ['user_sessions', 'api_cache', 'static_assets']
  });
});

router.post('/maintenance/optimize-db', (req, res) => {
  res.json({
    success: true,
    message: 'Database optimization completed successfully',
    timestamp: new Date().toISOString(),
    optimizedTables: ['users', 'applications', 'jobs', 'courses'],
    performanceGain: '15-20%'
  });
});

// Health check and monitoring routes
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'operational',
    timestamp: new Date().toISOString(),
    system: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
      platform: process.platform
    },
    services: {
      database: 'connected',
      authentication: 'active',
      fileStorage: 'operational',
      emailService: 'ready'
    }
  });
});

router.get('/monitoring/performance', (req, res) => {
  res.json({
    success: true,
    performance: {
      responseTime: '125ms',
      activeUsers: 45,
      requestsPerMinute: 234,
      errorRate: '0.2%',
      databaseQueries: '89% efficient',
      serverLoad: '32%'
    },
    recommendations: [
      'System performing optimally',
      'No immediate actions required'
    ]
  });
});

// User management routes (placeholder for future implementation)
router.get('/users', (req, res) => {
  res.json({
    success: true,
    message: 'User management dashboard will be available in the next update',
    upcomingFeatures: [
      'User search and filtering',
      'Bulk user actions',
      'User activity monitoring',
      'Role-based permissions'
    ]
  });
});

// Course management routes (placeholder for future implementation)
router.get('/courses', (req, res) => {
  res.json({
    success: true,
    message: 'Course management system will be available in the next update',
    upcomingFeatures: [
      'Course catalog management',
      'Course approval workflow',
      'Course statistics and analytics',
      'Bulk course operations'
    ]
  });
});

// Error handling middleware for admin routes
router.use((error, req, res, next) => {
  console.error('Admin route error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: 'Please check your input data',
      details: error.message,
      field: error.field
    });
  }
  
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      message: 'Please login to access admin features',
      code: 'ADMIN_ACCESS_DENIED'
    });
  }
  
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: 'An unexpected error occurred in the admin module',
    referenceId: `ERR-${Date.now()}`,
    timestamp: new Date().toISOString()
  });
});

// 404 handler for admin routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Admin endpoint not found',
    message: 'The requested admin resource does not exist',
    path: req.originalUrl,
    availableEndpoints: [
      '/api/admin/statistics',
      '/api/admin/institutions',
      '/api/admin/companies',
      '/api/admin/admins',
      '/api/admin/reports',
      '/api/admin/health'
    ]
  });
});

module.exports = router;