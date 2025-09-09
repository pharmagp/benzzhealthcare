const express = require('express');
const User = require('../models/User');
const { protect, authorize, authorizeRole, ownerOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes below use protect middleware
router.use(protect);

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
router.get('/', authorize('users', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    let query = {};

    // Role filter
    if (role) {
      query.role = role;
    }

    // Active status filter
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Search filter
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    const sortOptions = {};
    const order = sortOrder === 'desc' ? -1 : 1;
    sortOptions[sortBy] = order;

    // Execute query
    const users = await User.find(query)
      .populate('role', 'name description level')
      .sort(sortOptions)
      .limit(limitNum)
      .skip(skip)
      .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');

    // Get total count for pagination
    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      },
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private (Admin only)
router.get('/stats', authorize('users', 'read'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    // Removed email verification statistics
    
    // Users by role
    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentRegistrations = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Users with recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentlyActive = await User.countDocuments({
      lastLogin: { $gte: sevenDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        recentRegistrations,
        recentlyActive
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
});

// @desc    Create new user (Admin only)
// @route   POST /api/users
// @access  Private (Admin only)
router.post('/', authorize('users', 'create'), async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      isActive
    } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (firstName, lastName, email, password)'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // If no role is provided, find a default role
    let userRole = role;
    if (!userRole) {
      const Role = require('../models/Role');
      const defaultRole = await Role.findOne({ name: { $regex: /^user$/i } });
      if (defaultRole) {
        userRole = defaultRole._id;
      } else {
        return res.status(400).json({
          success: false,
          message: 'No role specified and no default role found'
        });
      }
    }

    // Create user data object
    const userData = {
      firstName,
      lastName,
      email: email.toLowerCase(),
      password,
      role: userRole,
      isActive: isActive !== undefined ? isActive : true
    };

    // Create user
    const user = await User.create(userData);

    // Populate role information for response
    await user.populate('role', 'name description level');

    // Remove sensitive information from response
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.resetPasswordToken;
    delete userResponse.resetPasswordExpire;
    delete userResponse.emailVerificationToken;
    delete userResponse.emailVerificationExpire;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userResponse
    });
  } catch (error) {
    // Create user error logging removed to reduce console output
    // console.error('Create user error:', error);
    
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(val => val.message).join(', ');
      return res.status(400).json({
        success: false,
        message: `Validation Error: ${message}`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating user'
    });
  }
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin or own profile)
router.get('/:id', ownerOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('role', 'name description level')
      .select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin or own profile)
router.put('/:id', ownerOrAdmin, async (req, res) => {
  try {
    // Fields that can be updated by all users
    const allowedFields = [
      'firstName',
      'lastName'
    ];

    // Check if user has users update/manage permissions
    const hasUserUpdatePermission = req.user.role && req.user.role.permissions && 
      req.user.role.permissions.some(permission => 
        permission.resource === 'users' && 
        ['update', 'manage'].includes(permission.action)
      );

    // Users with update permissions can update additional fields
    if (hasUserUpdatePermission || 
        (req.user.role && ['Admin', 'Super Admin'].includes(req.user.role.name))) {
      allowedFields.push('email', 'role', 'isActive');
    }

    // Super Admin can update all fields (including sensitive ones)
    if (req.user.role && req.user.role.name === 'Super Admin') {
      allowedFields.push('lastLogin');
    }

    // Filter request body to only include allowed fields
    const fieldsToUpdate = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        fieldsToUpdate[field] = req.body[field];
      }
    });

    // Validate role if it's being updated
    if (fieldsToUpdate.role) {
      const Role = require('../models/Role');
      const validRole = await Role.findOne({ _id: fieldsToUpdate.role, isActive: true });
      if (!validRole) {
        return res.status(400).json({
          success: false,
          message: 'Invalid role specified or role is inactive'
        });
      }
    }

    // Check for email uniqueness if email is being updated
    if (fieldsToUpdate.email) {
      const existingUser = await User.findOne({ 
        email: fieldsToUpdate.email.toLowerCase(),
        _id: { $ne: req.params.id }
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email address is already in use by another user'
        });
      }
    }

    // Prevent users from changing their own role (except Admin and Super Admin)
    if (req.body.role && req.params.id === req.user._id.toString()) {
      const isAdminOrSuperAdmin = req.user.role && 
        (req.user.role.name === 'Admin' || req.user.role.name === 'Super Admin');
      
      if (!isAdminOrSuperAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You cannot change your own role'
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true
      }
    ).populate({
      path: 'role',
      select: 'name description level permissions isActive',
      populate: {
        path: 'permissions',
        select: 'name description resource action'
      }
    }).select('-password -resetPasswordToken -resetPasswordExpire -emailVerificationToken -emailVerificationExpire');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(val => val.message).join(', ');
      return res.status(400).json({
        success: false,
        message: `Validation Error: ${message}`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
});

// @desc    Delete user (soft delete)
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
router.delete('/:id', authorize('users', 'delete'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    // If user is active, deactivate (soft delete)
    if (user.isActive) {
      user.isActive = false;
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'User deactivated successfully',
        action: 'deactivated'
      });
    } else {
      // If user is already inactive, permanently delete
      await User.findByIdAndDelete(req.params.id);
      
      res.status(200).json({
        success: true,
        message: 'User permanently deleted successfully',
        action: 'deleted'
      });
    }
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
});

// @desc    Reactivate user
// @route   PUT /api/users/:id/reactivate
// @access  Private (Admin only)
router.put('/:id/reactivate', authorize('users', 'update'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User reactivated successfully',
      data: {
        id: user._id,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Reactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while reactivating user'
    });
  }
});

// @desc    Change user role
// @route   PUT /api/users/:id/role
// @access  Private (Admin only)
router.put('/:id/role', authorize('users', 'update'), async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: 'Role is required'
      });
    }

    // Import Role model
    const Role = require('../models/Role');
    
    // Validate that the role exists and is active
    const validRole = await Role.findOne({ _id: role, isActive: true });
    if (!validRole) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified or role is inactive'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from changing their own role
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
    }

    user.role = role;
    await user.save();

    // Return updated user with populated role information
    const updatedUser = await User.findById(req.params.id)
      .populate('role', 'name description level permissions')
      .select('-password');

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while changing user role'
    });
  }
});

// @desc    Update user password (Admin only)
// @route   PUT /api/users/:id/password
// @access  Private (Admin only)
router.put('/:id/password', authorize('users', 'update'), async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password is required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Update user password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating password'
    });
  }
});

// @desc    Get user's activity log
// @route   GET /api/users/:id/activity
// @access  Private (Admin or own profile)
router.get('/:id/activity', ownerOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('lastLogin createdAt updatedAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // In a real application, you might have a separate ActivityLog model
    // For now, we'll return basic user activity information
    const activity = {
      lastLogin: user.lastLogin,
      accountCreated: user.createdAt,
      lastUpdated: user.updatedAt,
      // You could add more activity tracking here
      loginCount: 0, // Would need to track this separately
      profileUpdates: 0 // Would need to track this separately
    };

    res.status(200).json({
      success: true,
      data: activity
    });
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user activity'
    });
  }
});

// @desc    Toggle user status (active/inactive)
// @route   PATCH /api/users/:id/toggle-status
// @access  Private (Admin only)
router.patch('/:id/toggle-status', authorize('users', 'update'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user.id && user.isActive) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      });
    }

    // Toggle the status
    user.isActive = !user.isActive;
    await user.save();

    const action = user.isActive ? 'activated' : 'deactivated';

    res.status(200).json({
      success: true,
      message: `User ${action} successfully`,
      data: {
        userId: user._id,
        isActive: user.isActive,
        action
      }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling user status'
    });
  }
});

module.exports = router;