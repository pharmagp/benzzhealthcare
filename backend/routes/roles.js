const express = require('express');
const router = express.Router();
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

// @desc    Get all roles
// @route   GET /api/roles
// @access  Private (Admin only)
router.get('/', protect, authorize('roles', 'read'), async (req, res) => {
  try {
    // GET /api/roles - Request received
    
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'name',
      sortOrder = 'asc',
      isActive,
      level
    } = req.query;

    // Build query
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    if (level) {
      query.level = parseInt(level);
    }

    // Database query prepared

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    // Sort criteria prepared

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    // Pagination configured
    
    const roles = await Role.find(query)
      .populate('permissions', 'name description resource action')
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get user counts for each role
    const roleIds = roles.map(role => role._id);
    const userCounts = await User.aggregate([
      {
        $match: {
          role: { $in: roleIds },
          isActive: true
        }
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Create a map for quick lookup
    const userCountMap = {};
    userCounts.forEach(item => {
      userCountMap[item._id.toString()] = item.count;
    });

    // Add user count to each role
    const rolesWithUserCount = roles.map(role => ({
      ...role.toObject(),
      userCount: userCountMap[role._id.toString()] || 0
    }));

    const total = await Role.countDocuments(query);
    const totalPages = Math.ceil(total / parseInt(limit));

    // Successfully fetched roles

    res.status(200).json({
      success: true,
      data: rolesWithUserCount,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get roles error:', error);
    console.error('Error stack:', error.stack);
    
    // Enhanced error response
    let errorMessage = 'Server error while fetching roles';
    let statusCode = 500;
    
    if (error.name === 'CastError') {
      errorMessage = 'Invalid query parameter format';
      statusCode = 400;
    } else if (error.name === 'ValidationError') {
      errorMessage = 'Invalid request data';
      statusCode = 400;
    }
    
    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
});

// @desc    Get all permissions
// @route   GET /api/roles/permissions
// @access  Private (Admin only)
router.get('/permissions', protect, authorize('roles', 'read'), async (req, res) => {
  try {
    // GET /api/roles/permissions - Request received
    
    // Simple query without filtering to avoid casting issues
    const permissions = await Permission.find({ isActive: true }).sort({ resource: 1, action: 1 });
    // Found active permissions

    // Group permissions by resource
    const groupedPermissions = permissions.reduce((acc, permission) => {
      if (!acc[permission.resource]) {
        acc[permission.resource] = [];
      }
      acc[permission.resource].push(permission);
      return acc;
    }, {});

    // Permissions grouped by resource

    res.status(200).json({
      success: true,
      data: {
        permissions: groupedPermissions
      }
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    console.error('Error stack:', error.stack);
    
    // Enhanced error response
    let errorMessage = 'Server error while fetching permissions';
    let statusCode = 500;
    
    if (error.name === 'CastError') {
      errorMessage = 'Invalid permission query';
      statusCode = 400;
    } else if (error.name === 'ValidationError') {
      errorMessage = 'Invalid permission data';
      statusCode = 400;
    }
    
    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
});

// @desc    Get single role
// @route   GET /api/roles/:id
// @access  Private (Admin only)
router.get('/:id', protect, authorize('roles', 'read'), async (req, res) => {
  try {
    const role = await Role.findById(req.params.id)
      .populate('permissions', 'name description resource action')
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    console.error('Get role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching role'
    });
  }
});

// @desc    Create new role
// @route   POST /api/roles
// @access  Private (Admin only)
router.post('/', protect, authorize('roles', 'create'), async (req, res) => {
  try {
    const { name, description, permissions, level } = req.body;

    // Validate required fields
    if (!name || !description || !permissions || !level) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, permissions, and level'
      });
    }

    // Check if role name already exists
    const existingRole = await Role.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        message: 'Role with this name already exists'
      });
    }

    // Validate permissions exist
    const validPermissions = await Permission.find({ _id: { $in: permissions }, isActive: true });
    if (validPermissions.length !== permissions.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more permissions are invalid or inactive'
      });
    }

    // Create role
    const role = new Role({
      name,
      description,
      permissions,
      level,
      createdBy: req.user._id
    });

    const savedRole = await role.save();
    
    // Populate the saved role
    const populatedRole = await Role.findById(savedRole._id)
      .populate('permissions', 'name description resource action')
      .populate('createdBy', 'firstName lastName email');

    res.status(201).json({
      success: true,
      data: populatedRole,
      message: 'Role created successfully'
    });
  } catch (error) {
    console.error('Create role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating role'
    });
  }
});

// @desc    Update role
// @route   PUT /api/roles/:id
// @access  Private (Admin only)
router.put('/:id', protect, authorize('roles', 'update'), async (req, res) => {
  try {
    const { name, description, permissions, level, isActive } = req.body;

    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    // Prevent modification of system roles' core properties
    if (role.isSystemRole && (name !== role.name)) {
      return res.status(403).json({
        success: false,
        message: 'System role names cannot be modified'
      });
    }

    // Check if new name already exists (if name is being changed)
    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      if (existingRole) {
        return res.status(400).json({
          success: false,
          message: 'Role with this name already exists'
        });
      }
    }

    // Validate permissions if provided
    if (permissions) {
      const validPermissions = await Permission.find({ _id: { $in: permissions }, isActive: true });
      if (validPermissions.length !== permissions.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more permissions are invalid or inactive'
        });
      }
    }

    // Update fields
    const updateFields = { updatedBy: req.user._id };
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;
    if (permissions) updateFields.permissions = permissions;
    if (level) updateFields.level = level;
    if (isActive !== undefined) updateFields.isActive = isActive;

    const updatedRole = await Role.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('permissions', 'name description resource action')
     .populate('createdBy', 'firstName lastName email')
     .populate('updatedBy', 'firstName lastName email');

    res.status(200).json({
      success: true,
      data: updatedRole,
      message: 'Role updated successfully'
    });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating role'
    });
  }
});

// @desc    Delete role
// @route   DELETE /api/roles/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('roles', 'delete'), async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    // Prevent deletion of system roles
    if (role.isSystemRole) {
      return res.status(403).json({
        success: false,
        message: 'System roles cannot be deleted'
      });
    }

    // Check if any users are assigned to this role
    const usersWithRole = await User.countDocuments({ role: req.params.id });
    if (usersWithRole > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete role. ${usersWithRole} user(s) are assigned to this role`
      });
    }

    await Role.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Role deleted successfully'
    });
  } catch (error) {
    console.error('Delete role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting role'
    });
  }
});

// @desc    Get all permissions
// @route   GET /api/roles/permissions
// @access  Private (Admin only)
router.get('/permissions', protect, authorize('roles', 'read'), async (req, res) => {
  try {
    // Simple query without filtering to avoid casting issues
    const permissions = await Permission.find({ isActive: true }).sort({ resource: 1, action: 1 });

    // Group permissions by resource
    const groupedPermissions = permissions.reduce((acc, permission) => {
      if (!acc[permission.resource]) {
        acc[permission.resource] = [];
      }
      acc[permission.resource].push(permission);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        permissions: groupedPermissions
      }
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching permissions'
    });
  }
});

// @desc    Get all permissions (alternative endpoint)
// @route   GET /api/roles/permissions/all
// @access  Private (Admin only)
router.get('/permissions/all', protect, authorize('roles', 'read'), async (req, res) => {
  try {
    const { resource, action, isActive } = req.query;
    
    const query = {};
    if (resource) query.resource = resource;
    if (action) query.action = action;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const permissions = await Permission.find(query).sort({ resource: 1, action: 1 });

    // Group permissions by resource
    const groupedPermissions = permissions.reduce((acc, permission) => {
      if (!acc[permission.resource]) {
        acc[permission.resource] = [];
      }
      acc[permission.resource].push(permission);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: permissions,
      grouped: groupedPermissions
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching permissions'
    });
  }
});

// @desc    Assign role to user
// @route   PUT /api/roles/assign/:userId
// @access  Private (Admin only)
router.put('/assign/:userId', protect, authorize('users', 'update'), async (req, res) => {
  try {
    const { roleId } = req.body;
    const { userId } = req.params;

    if (!roleId) {
      return res.status(400).json({
        success: false,
        message: 'Role ID is required'
      });
    }

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate role exists and is active
    const role = await Role.findOne({ _id: roleId, isActive: true });
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found or inactive'
      });
    }

    // Update user role
    user.role = roleId;
    await user.save();

    // Return updated user with populated role
    const updatedUser = await User.findById(userId)
      .populate('role', 'name description level permissions')
      .select('-password');

    res.status(200).json({
      success: true,
      data: updatedUser,
      message: 'Role assigned successfully'
    });
  } catch (error) {
    console.error('Assign role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning role'
    });
  }
});

module.exports = router;