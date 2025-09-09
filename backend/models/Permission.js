const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Permission name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Permission name cannot exceed 50 characters']
  },
  description: {
    type: String,
    required: [true, 'Permission description is required'],
    trim: true,
    maxlength: [200, 'Permission description cannot exceed 200 characters']
  },
  resource: {
    type: String,
    required: [true, 'Resource is required'],
    enum: ['users', 'products', 'roles', 'dashboard', 'reports', 'settings', 'email-templates', 'categories', 'enquiries'],
    trim: true
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    enum: ['create', 'read', 'update', 'delete', 'manage', 'export'],
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create compound index for resource and action
permissionSchema.index({ resource: 1, action: 1 });
permissionSchema.index({ isActive: 1 });

// Virtual for full permission identifier
permissionSchema.virtual('identifier').get(function() {
  return `${this.resource}:${this.action}`;
});

// Static method to find permissions by resource
permissionSchema.statics.findByResource = function(resource) {
  return this.find({ resource, isActive: true });
};

// Static method to find permissions by action
permissionSchema.statics.findByAction = function(action) {
  return this.find({ action, isActive: true });
};

// Static method to check if permission exists
permissionSchema.statics.permissionExists = function(resource, action) {
  return this.findOne({ resource, action, isActive: true });
};

module.exports = mongoose.model('Permission', permissionSchema);