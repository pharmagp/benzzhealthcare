const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Role name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Role name cannot exceed 50 characters']
  },
  description: {
    type: String,
    required: [true, 'Role description is required'],
    trim: true,
    maxlength: [200, 'Role description cannot exceed 200 characters']
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission',
    required: true
  }],
  level: {
    type: Number,
    required: [true, 'Role level is required'],
    min: [1, 'Role level must be at least 1'],
    max: [10, 'Role level cannot exceed 10']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isSystemRole: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
// Note: name index is automatically created by unique: true in schema
roleSchema.index({ level: 1 });
roleSchema.index({ isActive: 1 });
roleSchema.index({ isSystemRole: 1 });

// Virtual for permission count
roleSchema.virtual('permissionCount').get(function() {
  return this.permissions ? this.permissions.length : 0;
});

// Pre-save middleware to prevent deletion of system roles
roleSchema.pre('remove', function(next) {
  if (this.isSystemRole) {
    return next(new Error('System roles cannot be deleted'));
  }
  next();
});

// Pre-save middleware to prevent modification of system role core properties
roleSchema.pre('save', function(next) {
  if (this.isSystemRole && this.isModified('name') && !this.isNew) {
    return next(new Error('System role names cannot be modified'));
  }
  next();
});

// Static method to find active roles
roleSchema.statics.findActive = function() {
  return this.find({ isActive: true }).populate('permissions');
};

// Static method to find roles by level
roleSchema.statics.findByLevel = function(level) {
  return this.find({ level, isActive: true }).populate('permissions');
};

// Static method to find roles with specific permission
roleSchema.statics.findWithPermission = function(permissionId) {
  return this.find({ 
    permissions: permissionId, 
    isActive: true 
  }).populate('permissions');
};

// Instance method to check if role has specific permission
roleSchema.methods.hasPermission = function(permissionId) {
  return this.permissions.some(permission => 
    permission._id.toString() === permissionId.toString()
  );
};

// Instance method to add permission
roleSchema.methods.addPermission = function(permissionId) {
  if (!this.hasPermission(permissionId)) {
    this.permissions.push(permissionId);
  }
  return this;
};

// Instance method to remove permission
roleSchema.methods.removePermission = function(permissionId) {
  this.permissions = this.permissions.filter(permission => 
    permission._id.toString() !== permissionId.toString()
  );
  return this;
};

module.exports = mongoose.model('Role', roleSchema);