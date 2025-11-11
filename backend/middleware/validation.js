const validationMiddleware = {
  // Validate required fields
  validateRequiredFields: (requiredFields) => {
    return (req, res, next) => {
      const missingFields = [];
      
      requiredFields.forEach(field => {
        if (!req.body[field] && req.body[field] !== 0) {
          missingFields.push(field);
        }
      });
      
      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: `The following fields are required: ${missingFields.join(', ')}`,
          missingFields,
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }
      
      next();
    };
  },

  // Validate email format
  validateEmail: (req, res, next) => {
    const email = req.body.email;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
        example: 'user@example.com',
        code: 'INVALID_EMAIL_FORMAT'
      });
    }
    
    next();
  },

  // Validate password strength
  validatePassword: (req, res, next) => {
    const password = req.body.password;
    
    if (password && password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Weak password',
        message: 'Password must be at least 6 characters long',
        minLength: 6,
        code: 'WEAK_PASSWORD'
      });
    }
    
    next();
  },

  // Validate action parameter
  validateAction: (validActions) => {
    return (req, res, next) => {
      const action = req.body.action;
      
      if (action && !validActions.includes(action)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid action',
          message: `Action must be one of: ${validActions.join(', ')}`,
          validActions,
          code: 'INVALID_ACTION'
        });
      }
      
      next();
    };
  },

  // Validate numeric parameters
  validateNumeric: (fields) => {
    return (req, res, next) => {
      const invalidFields = [];
      
      fields.forEach(field => {
        if (req.body[field] && isNaN(Number(req.body[field]))) {
          invalidFields.push(field);
        }
      });
      
      if (invalidFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid numeric fields',
          message: `The following fields must be numeric: ${invalidFields.join(', ')}`,
          invalidFields,
          code: 'INVALID_NUMERIC_FIELDS'
        });
      }
      
      next();
    };
  },

  // Validate date parameters
  validateDate: (fields) => {
    return (req, res, next) => {
      const invalidFields = [];
      
      fields.forEach(field => {
        if (req.body[field] && isNaN(Date.parse(req.body[field]))) {
          invalidFields.push(field);
        }
      });
      
      if (invalidFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date fields',
          message: `The following fields must be valid dates: ${invalidFields.join(', ')}`,
          invalidFields,
          code: 'INVALID_DATE_FIELDS'
        });
      }
      
      next();
    };
  },

  // Validate array parameters
  validateArray: (fields) => {
    return (req, res, next) => {
      const invalidFields = [];
      
      fields.forEach(field => {
        if (req.body[field] && !Array.isArray(req.body[field])) {
          invalidFields.push(field);
        }
      });
      
      if (invalidFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid array fields',
          message: `The following fields must be arrays: ${invalidFields.join(', ')}`,
          invalidFields,
          code: 'INVALID_ARRAY_FIELDS'
        });
      }
      
      next();
    };
  }
};

module.exports = validationMiddleware;