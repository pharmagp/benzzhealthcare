const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, authorize, authorizeRole } = require('../middleware/auth');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { active } = req.query;
    let query = {};
    
    if (active === 'true') {
      query.isActive = true;
    }
    
    const categories = await Category.find(query)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ name: 1 });
    
    // Update product counts for each category
    for (let category of categories) {
      await category.updateProductCount();
    }
    
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    // Update product count
    await category.updateProductCount();
    
    res.status(200).json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching category',
      error: error.message
    });
  }
});

// @desc    Create new category
// @route   POST /api/categories
// @access  Private (categories:create)
router.post('/', protect, authorize('categories', 'create'), async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }
    
    // Check if category already exists
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } 
    });
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
    
    const category = await Category.create({
      name: name.trim(),
      description: description?.trim(),
      createdBy: req.user.id
    });
    
    const populatedCategory = await Category.findById(category._id)
      .populate('createdBy', 'name email');
    
    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: populatedCategory
    });
  } catch (error) {
    console.error('Error creating category:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (categories:update)
router.put('/:id', protect, authorize('categories', 'update'), async (req, res) => {
  try {
    const { name, description, isActive } = req.body;
    
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    // Check if new name conflicts with existing category
    if (name && name.trim() !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      
      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }
    }
    
    // Update fields
    if (name !== undefined) category.name = name.trim();
    if (description !== undefined) category.description = description?.trim();
    if (isActive !== undefined) category.isActive = isActive;
    category.updatedBy = req.user.id;
    
    await category.save();
    
    // If category name changed, update all products using this category
    if (name && name.trim() !== category.name) {
      await Product.updateMany(
        { category: category.name },
        { category: name.trim() }
      );
    }
    
    const updatedCategory = await Category.findById(category._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
    
    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error updating category:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating category',
      error: error.message
    });
  }
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (categories:delete)
router.delete('/:id', protect, authorize('categories', 'delete'), async (req, res) => {
  try {
    const { reassignTo, forceDelete } = req.body;
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    // Check if category has products
    const productCount = await Product.countDocuments({ category: category._id });
    
    if (productCount > 0) {
      if (reassignTo) {
        // Reassign products to another category
        const targetCategory = await Category.findById(reassignTo);
        if (!targetCategory) {
          return res.status(400).json({
            success: false,
            message: 'Target category for reassignment not found'
          });
        }
        
        // Update all products to use the new category
        await Product.updateMany(
          { category: category._id },
          { category: reassignTo }
        );
        
        // Update product counts
        await targetCategory.updateProductCount();
        
      } else if (forceDelete) {
        // Force delete - set products category to null or inactive
        await Product.updateMany(
          { category: category._id },
          { category: null, isActive: false }
        );
        
      } else {
        // Return error with product count and available categories for reassignment
        const availableCategories = await Category.find({ 
          _id: { $ne: req.params.id }, 
          isActive: true 
        }).select('_id name');
        
        return res.status(400).json({
          success: false,
          message: `Cannot delete category. ${productCount} product(s) are using this category.`,
          data: {
            productCount,
            availableCategories,
            options: {
              reassign: 'Provide reassignTo field with target category ID',
              forceDelete: 'Set forceDelete to true to deactivate products'
            }
          }
        });
      }
    }
    
    await Category.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
      data: {
        deletedCategory: category.name,
        productsReassigned: reassignTo ? productCount : 0,
        productsDeactivated: forceDelete ? productCount : 0
      }
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting category',
      error: error.message
    });
  }
});

// @desc    Get category statistics
// @route   GET /api/categories/stats
// @access  Private (categories:read)
router.get('/stats/overview', protect, authorize('categories', 'read'), async (req, res) => {
  try {
    const totalCategories = await Category.countDocuments();
    const activeCategories = await Category.countDocuments({ isActive: true });
    const inactiveCategories = totalCategories - activeCategories;
    
    // Get categories with product counts
    const categoriesWithProducts = await Category.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: 'name',
          foreignField: 'category',
          as: 'products'
        }
      },
      {
        $project: {
          name: 1,
          productCount: { $size: '$products' },
          isActive: 1
        }
      },
      {
        $sort: { productCount: -1 }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalCategories,
        activeCategories,
        inactiveCategories,
        categoriesWithProducts
      }
    });
  } catch (error) {
    console.error('Error fetching category statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching category statistics',
      error: error.message
    });
  }
});

module.exports = router;