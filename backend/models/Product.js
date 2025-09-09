const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters'],
    minlength: [2, 'Product name must be at least 2 characters long']
  },
  images: [{
    url: {
      type: String,
      validate: {
        validator: function(v) {
          if (!v || v.trim() === '') return true; // Allow empty URLs
          // Check if it's a valid URL or a relative path starting with /uploads/
          try {
            new URL(v);
            return true;
          } catch {
            // Allow relative paths and localhost URLs
            return v.startsWith('/uploads/') || 
                   v.startsWith('http://localhost:') || 
                   v.startsWith('https://') ||
                   v.startsWith('http://');
          }
        },
        message: 'Invalid image URL format. Must be a valid URL or start with /uploads/'
      }
    },
    alt: {
      type: String,
      default: ''
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  manufacturer: {
    type: String,
    default: 'benzz healthcare',
    trim: true,
    minlength: [2, 'Manufacturer name must be at least 2 characters long']
  },
  sku: {
    type: String,
    trim: true,
    uppercase: true,
    match: [/^[A-Z0-9-_]+$/, 'SKU must contain only uppercase letters, numbers, hyphens, and underscores']
  },
  basePrice: {
    type: Number,
    min: [0, 'Base price must be a positive number']
  },
  urlPath: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[a-z0-9-]+$/, 'URL path must contain only lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  const primaryImg = this.images.find(img => img.isPrimary);
  return primaryImg || (this.images.length > 0 ? this.images[0] : null);
});

// Virtual for image count
productSchema.virtual('imageCount').get(function() {
  return this.images.length;
});

// Indexes for better query performance
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'images.isPrimary': 1 });
// Note: seo.slug index is automatically created by unique: true in schema

// Pre-save middleware to handle images
productSchema.pre('save', function(next) {
  if (this.isModified('images')) {
    // Ensure only one primary image
    let primaryCount = 0;
    this.images.forEach((img, index) => {
      if (img.isPrimary) {
        primaryCount++;
        if (primaryCount > 1) {
          img.isPrimary = false;
        }
      }
      // Set order if not specified
      if (img.order === undefined || img.order === null) {
        img.order = index;
      }
    });
    
    // If no primary image, set first one as primary
    if (primaryCount === 0 && this.images.length > 0) {
      this.images[0].isPrimary = true;
    }
    
    // Sort images by order
    this.images.sort((a, b) => a.order - b.order);
  }
  next();
});

// Static method to find products by category
productSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true })
    .populate('category', 'name description');
};

// Static method to find featured products
productSchema.statics.getFeaturedProducts = function(limit = 10) {
  return this.find({ isFeatured: true, isActive: true })
    .populate('category', 'name description')
    .sort({ 'rating.average': -1, views: -1 })
    .limit(limit);
};

// Static method to search products
productSchema.statics.searchProducts = function(query, options = {}) {
  const {
    category,
    featured,
    sortBy = 'createdAt',
    sortOrder = -1,
    limit = 20,
    skip = 0
  } = options;

  let searchQuery = {
    isActive: true
  };

  if (query) {
    searchQuery.$text = { $search: query };
  }

  if (category) searchQuery.category = category;
  if (featured) searchQuery.isFeatured = true;

  return this.find(searchQuery)
    .populate('category', 'name description')
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(skip);
};

// Method to add image to product
productSchema.methods.addImage = function(imageData) {
  const newImage = {
    url: imageData.url,
    alt: imageData.alt || '',
    isPrimary: this.images.length === 0, // First image is primary
    order: this.images.length
  };
  this.images.push(newImage);
  return this.save();
};

// Method to remove image from product
productSchema.methods.removeImage = function(imageId) {
  const imageIndex = this.images.findIndex(img => img._id.toString() === imageId);
  if (imageIndex === -1) return Promise.reject(new Error('Image not found'));
  
  const removedImage = this.images[imageIndex];
  this.images.splice(imageIndex, 1);
  
  // If removed image was primary, set first image as primary
  if (removedImage.isPrimary && this.images.length > 0) {
    this.images[0].isPrimary = true;
  }
  
  return this.save();
};

// Method to reorder images
productSchema.methods.reorderImages = function(imageOrders) {
  imageOrders.forEach(({ imageId, order }) => {
    const image = this.images.find(img => img._id.toString() === imageId);
    if (image) {
      image.order = order;
    }
  });
  
  this.images.sort((a, b) => a.order - b.order);
  return this.save();
};

// Method to set primary image
productSchema.methods.setPrimaryImage = function(imageId) {
  this.images.forEach(img => {
    img.isPrimary = img._id.toString() === imageId;
  });
  return this.save();
};

// Instance method to increment views
productSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);