const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token (exclude password) and populate role with permissions
      req.user = await User.findById(decoded.id)
        .select('-password')
        .populate({
          path: 'role',
          populate: {
            path: 'permissions',
            select: 'name resource action'
          }
        });

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!req.user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'User account is deactivated'
        });
      }

      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token'
    });
  }
};

// Grant access to specific roles (legacy support)
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Make role comparison case-insensitive
    const userRoleName = req.user.role?.name?.toLowerCase();
    const allowedRoles = roles.map(role => role.toLowerCase());
    
    if (!req.user.role || !allowedRoles.includes(userRoleName)) {
      return res.status(403).json({
        success: false,
        message: `User role is not authorized to access this route`
      });
    }

    next();
  };
};

// Grant access based on specific permissions
const authorize = (resource, action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'User has no role assigned'
      });
    }

    // Check if user's role is active
    if (!req.user.role.isActive) {
      return res.status(403).json({
        success: false,
        message: 'User role is inactive'
      });
    }

    // Check if user has the required permission
    const hasPermission = req.user.role.permissions.some(permission => {
      return permission.resource === resource && 
             (permission.action === action || permission.action === 'manage');
    });

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions. Required: ${resource}:${action}`
      });
    }

    next();
  };
};

// Optional authentication - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Continue without user if token is invalid
      req.user = null;
    }
  }

  next();
};

// Check if user owns the resource or is admin
const ownerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'User not authenticated'
    });
  }

  // Allow if user is admin (check by role name)
  if (req.user.role && req.user.role.name === 'Admin') {
    return next();
  }

  // Allow if user is super admin
  if (req.user.role && req.user.role.name === 'Super Admin') {
    return next();
  }

  // Allow if user has users update/manage permissions
  if (req.user.role && req.user.role.permissions) {
    const hasUpdatePermission = req.user.role.permissions.some(permission => 
      permission.resource === 'users' && 
      ['update', 'manage'].includes(permission.action)
    );
    
    if (hasUpdatePermission) {
      return next();
    }
  }

  // Allow if user owns the resource
  const resourceUserId = req.params.userId || req.params.id;
  if (req.user._id.toString() === resourceUserId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied. You can only access your own resources.'
  });
};

// Rate limiting middleware


// Validate API key for external integrations
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({
      success: false,
      message: 'API key is required'
    });
  }

  // In production, store API keys in database with proper hashing
  const validApiKeys = process.env.VALID_API_KEYS ? process.env.VALID_API_KEYS.split(',') : [];

  if (!validApiKeys.includes(apiKey)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid API key'
    });
  }

  next();
};

module.exports = {
  protect,
  authorize,
  authorizeRole,
  optionalAuth,
  ownerOrAdmin,
  validateApiKey
};