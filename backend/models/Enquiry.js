const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  // User Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please provide a valid phone number']
  },
  company: {
    type: String,
    trim: true,
    maxlength: [200, 'Company name cannot exceed 200 characters']
  },
  
  // Product Information
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: function() {
      // Only require product for new enquiries, allow null for existing ones with deleted products
      return this.isNew;
    },
    validate: {
      validator: function(value) {
        // Allow null for existing enquiries (deleted products)
        return this.isNew ? value != null : true;
      },
      message: 'Product reference is required for new enquiries'
    }
  },
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  
  // Enquiry Details
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  quantity: {
    type: Number,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Status and Tracking
  status: {
    type: String,
    enum: ['new', 'pending', 'cancelled', 'in_progress', 'responded', 'closed'],
    default: 'new'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  // Admin Notes
  adminNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Admin notes cannot exceed 1000 characters']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Email Tracking
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  },
  confirmationEmailSent: {
    type: Boolean,
    default: false
  },
  confirmationEmailSentAt: {
    type: Date
  },
  
  // Response Tracking
  responseDate: {
    type: Date
  },
  responseBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Metadata
  source: {
    type: String,
    enum: ['website', 'phone', 'email', 'other'],
    default: 'website'
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
enquirySchema.index({ email: 1 });
enquirySchema.index({ product: 1 });
enquirySchema.index({ status: 1 });
enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ priority: 1, status: 1 });

// Virtual for enquiry age in days
enquirySchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for response time in hours
enquirySchema.virtual('responseTimeInHours').get(function() {
  if (!this.responseDate) return null;
  return Math.floor((this.responseDate - this.createdAt) / (1000 * 60 * 60));
});

// Pre-save middleware to update timestamps
enquirySchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'responded' && !this.responseDate) {
    this.responseDate = new Date();
  }
  next();
});

// Static method to get enquiry statistics
enquirySchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const totalEnquiries = await this.countDocuments();
  const todayEnquiries = await this.countDocuments({
    createdAt: {
      $gte: new Date(new Date().setHours(0, 0, 0, 0))
    }
  });
  
  return {
    total: totalEnquiries,
    today: todayEnquiries,
    byStatus: stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {})
  };
};

// Instance method to mark as responded
enquirySchema.methods.markAsResponded = function(userId) {
  this.status = 'responded';
  this.responseDate = new Date();
  this.responseBy = userId;
  return this.save();
};

module.exports = mongoose.model('Enquiry', enquirySchema);