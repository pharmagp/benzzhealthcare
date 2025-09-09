const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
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

// @desc    Upload images for a specific product
// @route   POST /api/upload/product/:productId/images
// @access  Private
router.post('/product/:productId/images', protect, upload.array('images', 25), async (req, res) => {
  try {
    const { productId } = req.params;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided'
      });
    }

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      // Clean up uploaded files if product not found
      req.files.forEach(file => {
        const filePath = path.join(imagesDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
      
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Add images to product
    const newImages = req.files.map((file, index) => ({
      url: `${process.env.BACKEND_URL}/uploads/images/${file.filename}`,
      alt: req.body.alts ? req.body.alts[index] || '' : '',
      isPrimary: product.images.length === 0 && index === 0, // First image of empty product is primary
      order: product.images.length + index
    }));

    product.images.push(...newImages);
    await product.save();

    res.status(200).json({
      success: true,
      message: `${req.files.length} images uploaded and added to product`,
      images: newImages,
      product: {
        _id: product._id,
        images: product.images
      }
    });
  } catch (error) {
    console.error('Product images upload error:', error);
    
    // Clean up uploaded files on error
    if (req.files) {
      req.files.forEach(file => {
        const filePath = path.join(imagesDir, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error uploading images to product'
    });
  }
});

// @desc    Remove image from product
// @route   DELETE /api/upload/product/:productId/images/:imageId
// @access  Private
router.delete('/product/:productId/images/:imageId', protect, async (req, res) => {
  console.log(`🗑️  DELETE request received for product ${req.params.productId}, image ${req.params.imageId}`);
  try {
    const { productId, imageId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const imageIndex = product.images.findIndex(img => img._id.toString() === imageId);
    if (imageIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Image not found in product'
      });
    }

    const imageToRemove = product.images[imageIndex];
    
    // Delete physical file
    const filename = path.basename(imageToRemove.url);
    const filePath = path.join(imagesDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from product using the model method
    await product.removeImage(imageId);
    console.log(`✅ Image ${imageId} successfully removed from product ${productId}`);

    res.status(200).json({
      success: true,
      message: 'Image removed from product successfully',
      product: {
        _id: product._id,
        images: product.images
      }
    });
  } catch (error) {
    console.error(`❌ Product image removal error for product ${req.params.productId}, image ${req.params.imageId}:`, error);
    res.status(500).json({
      success: false,
      message: 'Error removing image from product'
    });
  }
});

// @desc    Set primary image for product
// @route   PUT /api/upload/product/:productId/images/:imageId/primary
// @access  Private
router.put('/product/:productId/images/:imageId/primary', protect, async (req, res) => {
  try {
    const { productId, imageId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const imageExists = product.images.some(img => img._id.toString() === imageId);
    if (!imageExists) {
      return res.status(404).json({
        success: false,
        message: 'Image not found in product'
      });
    }

    await product.setPrimaryImage(imageId);

    res.status(200).json({
      success: true,
      message: 'Primary image updated successfully',
      product: {
        _id: product._id,
        images: product.images,
        primaryImage: product.primaryImage
      }
    });
  } catch (error) {
    console.error('Set primary image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting primary image'
    });
  }
});

// @desc    Reorder product images
// @route   PUT /api/upload/product/:productId/images/reorder
// @access  Private
router.put('/product/:productId/images/reorder', protect, async (req, res) => {
  try {
    const { productId } = req.params;
    const { imageOrders } = req.body; // Array of { imageId, order }

    if (!imageOrders || !Array.isArray(imageOrders)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image orders data'
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await product.reorderImages(imageOrders);

    res.status(200).json({
      success: true,
      message: 'Images reordered successfully',
      product: {
        _id: product._id,
        images: product.images
      }
    });
  } catch (error) {
    console.error('Reorder images error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reordering images'
    });
  }
});

// @desc    Update image metadata
// @route   PUT /api/upload/product/:productId/images/:imageId
// @access  Private
router.put('/product/:productId/images/:imageId', protect, async (req, res) => {
  try {
    const { productId, imageId } = req.params;
    const { alt } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const image = product.images.find(img => img._id.toString() === imageId);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found in product'
      });
    }

    if (alt !== undefined) {
      image.alt = alt;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Image metadata updated successfully',
      image: image
    });
  } catch (error) {
    console.error('Update image metadata error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating image metadata'
    });
  }
});

// @desc    Upload single image
// @route   POST /api/upload/image
// @access  Private
router.post('/image', protect, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: `/uploads/images/${req.file.filename}`
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading image'
    });
  }
});

// @desc    Upload multiple images
// @route   POST /api/upload/images
// @access  Private
router.post('/images', protect, upload.array('images', 25), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      path: `/uploads/images/${file.filename}`
    }));

    res.status(200).json({
      success: true,
      message: `${req.files.length} images uploaded successfully`,
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Multiple images upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading images'
    });
  }
});

// @desc    Delete image
// @route   DELETE /api/upload/image/:filename
// @access  Private
router.delete('/image/:filename', protect, (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(imagesDir, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Image file not found'
      });
    }

    // Delete the file
    fs.unlinkSync(filePath);

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Image deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting image'
    });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 25 files allowed.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name for file upload.'
      });
    }
  }
  
  if (error.message === 'Only image files are allowed!') {
    return res.status(400).json({
      success: false,
      message: 'Only image files are allowed!'
    });
  }

  res.status(500).json({
    success: false,
    message: 'File upload error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

module.exports = router;