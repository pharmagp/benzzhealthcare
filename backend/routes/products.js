const express = require('express');
const multer = require('multer');
const Product = require('../models/Product');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
// Removed config import - using process.env directly

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
const imagesDir = path.join(uploadsDir, 'images');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, imagesDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp and random string
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, file.fieldname + '-' + uniqueSuffix + extension);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 25 // Maximum 25 files at once
  }
});

// @desc    Get all products
// @route   GET /api/products
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    // For authenticated users (dashboard), show all products including inactive ones
    // For public users, only show active products
    let query = {};
    if (!req.user) {
      query.isActive = true;
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query['pricing.basePrice'] = {};
      if (minPrice) query['pricing.basePrice'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.basePrice'].$lte = parseFloat(maxPrice);
    }

    // Stock filter
    if (inStock === 'true') {
      query['availability.status'] = 'In Stock';
    }

    // Featured filter
    if (featured === 'true') {
      query.isFeatured = true;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    const order = sortOrder === 'desc' ? -1 : 1;
    
    switch (sortBy) {
      case 'price':
        sortOptions['pricing.basePrice'] = order;
        break;
      case 'name':
        sortOptions.name = order;
        break;
      case 'rating':
        sortOptions['rating.average'] = order;
        break;
      case 'views':
        sortOptions.views = order;
        break;
      default:
        sortOptions.createdAt = order;
    }

    // Execute query
    const products = await Product.find(query)
      .populate('category', 'name description')
      .sort(sortOptions)
      .limit(limitNum)
      .skip(skip)
      .select('-__v');

    // Get total count for pagination
    const total = await Product.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      count: products.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      },
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const products = await Product.getFeaturedProducts(parseInt(limit, 10));

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured products'
    });
  }
});

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    
    // Get count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const count = await Product.countDocuments({ category, isActive: true });
        return { name: category, count };
      })
    );

    res.status(200).json({
      success: true,
      data: categoriesWithCount
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const {
      q: query,
      category,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sortBy,
      sortOrder,
      limit = 20,
      skip = 0
    } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const options = {
      category,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      inStock: inStock === 'true',
      featured: featured === 'true',
      sortBy,
      sortOrder: sortOrder === 'asc' ? 1 : -1,
      limit: parseInt(limit, 10),
      skip: parseInt(skip, 10)
    };

    const products = await Product.searchProducts(query, options);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during product search'
    });
  }
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if the id is a valid ObjectId format
    const mongoose = require('mongoose');
    const isValidObjectId = mongoose.Types.ObjectId.isValid(id);
    
    let query;
    if (isValidObjectId) {
      // If valid ObjectId, search by both _id and slug
      query = {
        $or: [
          { _id: id },
          { 'seo.slug': id }
        ],
        isActive: true
      };
    } else {
      // If not valid ObjectId, only search by slug
      query = {
        'seo.slug': id,
        isActive: true
      };
    }
    
    const product = await Product.findOne(query).populate('category', 'name description');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Increment views (don't await to avoid slowing response)
    product.incrementViews().catch(err => 
      console.error('Error incrementing views:', err)
    );

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product'
    });
  }
});

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Admin/Healthcare Provider)
router.post('/', protect, authorize('products', 'create'), upload.array('images', 25), async (req, res) => {
  try {
    // Process form data
    const productData = {
      name: req.body.name,
      category: req.body.category,
      manufacturer: req.body.manufacturer,
      description: req.body.description,
      isActive: req.body.isActive === 'true',
      isFeatured: req.body.isFeatured === 'true',
      images: []
    };

    // Handle existing images if provided
    if (req.body.existingImages) {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        if (Array.isArray(existingImages)) {
          productData.images = existingImages;
        }
      } catch (e) {
        console.log('Error parsing existing images:', e);
      }
    }

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: `${process.env.BACKEND_URL}/uploads/images/${file.filename}`,
        alt: req.body.name || '',
        isPrimary: productData.images.length === 0 && index === 0,
        order: productData.images.length + index
      }));
      productData.images.push(...newImages);
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = path.join(imagesDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `Duplicate field value: ${field}`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin/Healthcare Provider)
router.put('/:id', protect, authorize('products', 'update'), upload.array('images', 25), async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Process form data
    const updateData = {
      name: req.body.name,
      category: req.body.category,
      manufacturer: req.body.manufacturer,
      description: req.body.description,
      isActive: req.body.isActive === 'true',
      isFeatured: req.body.isFeatured === 'true'
    };

    // Handle images
    let images = [];
    
    // Handle existing images if provided
    if (req.body.existingImages) {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        if (Array.isArray(existingImages)) {
          images = existingImages;
        }
      } catch (e) {
        console.log('Error parsing existing images:', e);
      }
    }

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, index) => ({
        url: `${process.env.BACKEND_URL}/uploads/images/${file.filename}`,
        alt: req.body.name || '',
        isPrimary: images.length === 0 && index === 0,
        order: images.length + index
      }));
      images.push(...newImages);
    }

    // Clean up removed images from file system
    try {
      const currentImages = product.images || [];
      const newImageUrls = images.map(img => img.url);
      const imagesToDelete = currentImages.filter(img => !newImageUrls.includes(img.url));
      
      if (imagesToDelete.length > 0) {
        for (const image of imagesToDelete) {
          if (image.url) {
            // Extract filename from URL
            const filename = path.basename(image.url);
            const filePath = path.join(imagesDir, filename);
            
            // Check if file exists and delete it
            if (fs.existsSync(filePath)) {
              try {
                fs.unlinkSync(filePath);
                console.log(`Deleted removed image file: ${filename}`);
              } catch (fileError) {
                console.error(`Failed to delete image file ${filename}:`, fileError.message);
              }
            }
          }
        }
      }
    } catch (imageCleanupError) {
      console.error('Error during image cleanup:', imageCleanupError);
      // Don't fail the update operation if image cleanup fails, but log it
    }

    updateData.images = images;

    product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Update product error:', error);
    
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = path.join(imagesDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
});

//// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin/Healthcare Provider)
router.delete('/:id', protect, authorize('products', 'delete'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Admin or authorized user can delete products
    
    // Handle related data cleanup before permanent deletion
    try {
      // Import Enquiry model for cleanup
      const Enquiry = require('../models/Enquiry');
      
      // Update enquiries that reference this product
      // Mark them with a note that the product has been permanently deleted
      const enquiryUpdateResult = await Enquiry.updateMany(
        { product: req.params.id, status: { $in: ['new', 'in-progress'] } },
        { 
          $set: { 
            adminNotes: `Product "${product.name}" has been permanently deleted. Please contact customer for alternative options.`,
            status: 'cancelled',
            product: null // Remove the product reference
          }
        }
      );

      // Updated enquiries for permanently deleted product
    } catch (cleanupError) {
      console.error('Error during related data cleanup:', cleanupError);
      // Don't fail the delete operation if cleanup fails, but log it
    }

    // Clean up associated image files from storage
    try {
      const imagesDir = path.join(__dirname, '..', 'uploads', 'images');
      let deletedImagesCount = 0;
      
      if (product.images && product.images.length > 0) {
        // Cleaning up image files for product
        
        for (const image of product.images) {
          if (image.url) {
            // Extract filename from URL (handle both full URLs and relative paths)
            const filename = path.basename(image.url);
            const filePath = path.join(imagesDir, filename);
            
            // Check if file exists and delete it
            if (fs.existsSync(filePath)) {
              try {
                fs.unlinkSync(filePath);
                deletedImagesCount++;
                // Deleted image file
              } catch (fileError) {
                console.error(`Failed to delete image file ${filename}:`, fileError.message);
              }
            } else {
              // Image file not found (may have been already deleted)
            }
          }
        }
        
        // Successfully deleted image files
      } else {
        // No images to clean up for this product
      }
    } catch (imageCleanupError) {
      console.error('Error during image cleanup:', imageCleanupError);
      // Don't fail the delete operation if image cleanup fails, but log it
    }

    // Store product info before deletion for response
    const deletedProductInfo = {
      id: product._id,
      name: product.name,
      deletedAt: new Date().toISOString()
    };

    // Permanent deletion - remove from database
    await Product.findByIdAndDelete(req.params.id);
    
    // Product permanently deleted

    res.status(200).json({
      success: true,
      message: 'Product permanently deleted successfully',
      data: deletedProductInfo
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Set product as featured
// @route   PUT /api/products/:id/featured
// @access  Private (Admin only)
router.put('/:id/featured', protect, authorize('products', 'manage'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    product.isFeatured = !product.isFeatured;
    product.updatedBy = req.user.id;
    await product.save();

    res.status(200).json({
      success: true,
      data: {
        id: product._id,
        isFeatured: product.isFeatured
      }
    });
  } catch (error) {
    console.error('Toggle featured error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating featured status'
    });
  }
});

module.exports = router;