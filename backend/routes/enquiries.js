const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');
const EmailTemplate = require('../models/EmailTemplate');
const { protect, authorizeRole, authorize } = require('../middleware/auth');
const { Logger } = require('../utils/logger');
const { AppError, catchAsync, createValidationError } = require('../middleware/errorHandler');
const nodemailer = require('nodemailer');
// Removed unused config import

// Create logger instance for enquiries
const enquiryLogger = new Logger('enquiries');

// Email configuration
const createEmailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Dynamic email template functions
const getConfirmationEmailTemplate = async (enquiry) => {
  try {
    const template = await EmailTemplate.getActiveTemplate('confirmation');
    if (!template) {
      // Fallback to default template if none found
      return {
        subject: `Enquiry Confirmation - ${enquiry.subject}`,
        html: `<p>Dear ${enquiry.name},</p><p>Thank you for your enquiry. We will get back to you soon.</p><p>Reference ID: ${enquiry._id}</p>`
      };
    }

    // Prepare variables for template rendering
    const variables = {
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone,
      company: enquiry.company || '',
      productName: enquiry.productName,
      subject: enquiry.subject,
      message: enquiry.message,
      urgency: enquiry.urgency,
      submissionDate: new Date(enquiry.createdAt).toLocaleString(),
      dashboardUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
      enquiryId: enquiry._id.toString()
    };

    return template.render(variables);
  } catch (error) {
    enquiryLogger.error('Error getting confirmation email template', { error: error.message, enquiryId: enquiry._id });
    // Return fallback template
    return {
      subject: `Enquiry Confirmation - ${enquiry.subject}`,
      html: `<p>Dear ${enquiry.name},</p><p>Thank you for your enquiry. We will get back to you soon.</p><p>Reference ID: ${enquiry._id}</p>`
    };
  }
};

const getAdminNotificationTemplate = async (enquiry) => {
  try {
    const template = await EmailTemplate.getActiveTemplate('enquiry');
    if (!template) {
      // Fallback to default template if none found
      return {
        subject: `New Enquiry Received - ${enquiry.subject}`,
        html: `<p>New enquiry from ${enquiry.name} (${enquiry.email})</p><p>Product: ${enquiry.productName}</p><p>Message: ${enquiry.message}</p><p>Reference ID: ${enquiry._id}</p>`
      };
    }

    // Prepare variables for template rendering
    const variables = {
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone,
      company: enquiry.company || '',
      productName: enquiry.productName,
      subject: enquiry.subject,
      message: enquiry.message,
      urgency: enquiry.urgency,
      submissionDate: new Date(enquiry.createdAt).toLocaleString(),
      dashboardUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
      enquiryId: enquiry._id.toString()
    };

    return template.render(variables);
  } catch (error) {
    enquiryLogger.error('Error getting admin notification email template', { error: error.message, enquiryId: enquiry._id });
    // Return fallback template
    return {
      subject: `New Enquiry Received - ${enquiry.subject}`,
      html: `<p>New enquiry from ${enquiry.name} (${enquiry.email})</p><p>Product: ${enquiry.productName}</p><p>Message: ${enquiry.message}</p><p>Reference ID: ${enquiry._id}</p>`
    };
  }
};

// Send email function
const sendEmail = async (to, template) => {
  try {
    const transporter = createEmailTransporter();
    await transporter.sendMail({
      from: `"Benzz Healthcare" <${process.env.SMTP_USER}>`,
      to,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
    return true;
  } catch (error) {
    console.error(`Email sending failed to ${to}:`, error.message);
    return false;
  }
};

// @route   POST /api/enquiries
// @desc    Create a new enquiry
// @access  Public
router.post('/', catchAsync(async (req, res, next) => {
  const {
    name,
    email,
    phone,
    company,
    productId,
    subject,
    message,
    quantity,
    urgency
  } = req.body;

  // Validate required fields
  if (!name || !email || !phone || !productId || !subject || !message) {
    return next(createValidationError('required_fields', 'Please provide all required fields'));
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return next(createValidationError('email', 'Please provide a valid email address'));
  }

  // Validate phone format (basic validation)
  const phoneRegex = /^[\+]?[1-9][\d\s\-\(\)]{7,15}$/;
  if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    return next(createValidationError('phone', 'Please provide a valid phone number'));
  }

  // Verify product exists
  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // Create enquiry
  const enquiry = new Enquiry({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    company: company ? company.trim() : '',
    product: productId,
    productName: product.name,
    subject: subject.trim(),
    message: message.trim(),
    quantity: quantity || 1,
    urgency: urgency || 'medium',
    ipAddress: req.ip,
    userAgent: req.get('User-Agent')
  });

  await enquiry.save();
  enquiryLogger.enquiryCreated(enquiry._id, enquiry.email, enquiry.productName);

  // Initialize email status variables
  let confirmationEmailSent = false;
  let adminNotificationSent = false;

  // Send confirmation email to customer
  try {
    const confirmationTemplate = await getConfirmationEmailTemplate(enquiry);
    confirmationEmailSent = await sendEmail(email, confirmationTemplate);
    
    if (confirmationEmailSent) {
      enquiry.confirmationEmailSent = true;
      enquiry.confirmationEmailSentAt = new Date();
      enquiryLogger.emailSent('confirmation', email, enquiry._id);
    } else {
      enquiryLogger.emailFailed('confirmation', email, enquiry._id, 'Email sending failed');
    }
  } catch (error) {
    enquiryLogger.emailFailed('confirmation', email, enquiry._id, `Email error: ${error.message}`);
  }

  // Send notification email to admin
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@benzzhealthcare.com';
    const adminTemplate = await getAdminNotificationTemplate(enquiry);
    adminNotificationSent = await sendEmail(adminEmail, adminTemplate);
    
    if (adminNotificationSent) {
      enquiry.emailSent = true;
      enquiry.emailSentAt = new Date();
      enquiryLogger.emailSent('notification', adminEmail, enquiry._id);
    } else {
      enquiryLogger.emailFailed('notification', adminEmail, enquiry._id, 'Email sending failed');
    }
  } catch (error) {
    enquiryLogger.emailFailed('notification', process.env.ADMIN_EMAIL || 'admin@benzzhealthcare.com', enquiry._id, `Email error: ${error.message}`);
  }

  await enquiry.save();

  res.status(201).json({
    success: true,
    message: 'Enquiry submitted successfully',
    data: {
      enquiryId: enquiry._id,
      confirmationEmailSent,
      adminNotificationSent
    }
  });
}));

// @route   GET /api/enquiries
// @desc    Get all enquiries with filtering, sorting, and pagination
// @access  Private (Admin/Manager only) - Temporarily bypassed for testing
router.get('/', /* protect, authorizeRole('admin', 'manager'), */ catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    status,
    priority,
    urgency,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    dateFrom,
    dateTo
  } = req.query;

  // Validate pagination parameters
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
    return next(createValidationError('pagination', 'Invalid pagination parameters'));
  }

  // Build filter object
  const filter = {};
  
  if (status && ['new', 'pending', 'cancelled', 'in_progress', 'responded', 'closed'].includes(status)) {
    filter.status = status;
  }
  if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
    filter.priority = priority;
  }
  if (urgency && ['low', 'medium', 'high', 'urgent'].includes(urgency)) {
    filter.urgency = urgency;
  }
  
  if (search && search.trim()) {
    const searchTerm = search.trim();
    filter.$or = [
      { name: { $regex: searchTerm, $options: 'i' } },
      { email: { $regex: searchTerm, $options: 'i' } },
      { subject: { $regex: searchTerm, $options: 'i' } },
      { productName: { $regex: searchTerm, $options: 'i' } }
    ];
  }
  
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      if (isNaN(fromDate.getTime())) {
        return next(createValidationError('dateFrom', 'Invalid date format'));
      }
      filter.createdAt.$gte = fromDate;
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      if (isNaN(toDate.getTime())) {
        return next(createValidationError('dateTo', 'Invalid date format'));
      }
      filter.createdAt.$lte = toDate;
    }
  }

  // Validate sort parameters
  const allowedSortFields = ['createdAt', 'updatedAt', 'name', 'email', 'status', 'urgency', 'priority'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  // Build sort object
  const sort = {};
  sort[sortField] = sortDirection;

  // Execute query with pagination
  const skip = (pageNum - 1) * limitNum;
  
  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .populate('product', 'name category price')
      .populate('assignedTo', 'firstName lastName email')
      .populate('responseBy', 'firstName lastName email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum),
    Enquiry.countDocuments(filter)
  ]);

  // Get statistics
  const stats = await Enquiry.getStatistics();

  // Enquiries fetched logging removed to reduce console output
  // enquiryLogger.info('Enquiries fetched', {
  //   userId: req.user?.id || 'anonymous',
  //   filters: filter,
  //   page: pageNum,
  //   limit: limitNum,
  //   total
  // });

  res.json({
    success: true,
    data: {
      enquiries,
      pagination: {
        current: pageNum,
        pages: Math.ceil(total / limitNum),
        total,
        limit: limitNum
      },
      statistics: stats
    }
  });
}));

// @route   GET /api/enquiries/:id
// @desc    Get single enquiry by ID
// @access  Private (Admin/Manager only)
router.get('/:id', protect, authorizeRole('admin', 'manager'), catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  // Validate ObjectId format
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(createValidationError('id', 'Invalid enquiry ID format'));
  }

  const enquiry = await Enquiry.findById(id)
    .populate('product', 'name category price description images')
    .populate('assignedTo', 'firstName lastName email')
    .populate('responseBy', 'firstName lastName email');

  if (!enquiry) {
    return next(new AppError('Enquiry not found', 404));
  }

  // Enquiry viewed logging removed to reduce console output
  // enquiryLogger.info('Enquiry viewed', {
  //   enquiryId: id,
  //   viewedBy: req.user.id
  // });

  res.json({
    success: true,
    data: enquiry
  });
}));

// @route   PUT /api/enquiries/:id
// @desc    Update enquiry status and details
// @access  Private (Users with enquiry update permission)
router.put('/:id', protect, authorize('enquiries', 'update'), catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status, priority, adminNotes, assignedTo, responseMessage, emailSent } = req.body;
  
  // Validate ObjectId format
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(createValidationError('id', 'Invalid enquiry ID format'));
  }
  
  // Validate status if provided
  if (status && !['new', 'pending', 'cancelled', 'in_progress', 'responded', 'closed'].includes(status)) {
    return next(createValidationError('status', 'Invalid status value'));
  }
  
  // Validate priority if provided
  if (priority && !['low', 'medium', 'high', 'urgent'].includes(priority)) {
    return next(createValidationError('priority', 'Invalid priority value'));
  }
  
  const enquiry = await Enquiry.findById(id).populate('product', 'name');
  
  if (!enquiry) {
    return next(new AppError('Enquiry not found', 404));
  }
  
  // Handle enquiries with null product references (from deleted products)
  let productId = null;
  if (enquiry.product) {
    productId = enquiry.product._id || enquiry.product;
  }

  // Track changes for logging
  const changes = {};
  
  // Update fields
  if (status && status !== enquiry.status) {
    changes.status = { from: enquiry.status, to: status };
    enquiry.status = status;
    
    // Auto-sync email status when status changes to responded or closed
    if (status === 'responded' || status === 'closed') {
      enquiry.emailSent = true;
      changes.emailSent = { from: enquiry.emailSent, to: true };
    }
  }
  if (priority && priority !== enquiry.priority) {
    changes.priority = { from: enquiry.priority, to: priority };
    enquiry.priority = priority;
  }
  if (adminNotes !== undefined && adminNotes !== enquiry.adminNotes) {
    changes.adminNotes = { from: enquiry.adminNotes, to: adminNotes };
    enquiry.adminNotes = adminNotes;
  }
  if (assignedTo && assignedTo !== enquiry.assignedTo?.toString()) {
    changes.assignedTo = { from: enquiry.assignedTo, to: assignedTo };
    enquiry.assignedTo = assignedTo;
  }
  if (responseMessage && responseMessage !== enquiry.responseMessage) {
    changes.responseMessage = { added: true };
    enquiry.responseMessage = responseMessage;
    enquiry.responseBy = req.user.id;
    enquiry.responseAt = new Date();
  }
  if (emailSent !== undefined && emailSent !== enquiry.emailSent) {
    changes.emailSent = { from: enquiry.emailSent, to: emailSent };
    enquiry.emailSent = emailSent;
  }
    
  // If marking as responded, set response details
  if (status === 'responded' && enquiry.status !== 'responded') {
    enquiry.responseDate = new Date();
    enquiry.responseBy = req.user.id;
  }
  
  // Ensure product field is set to ObjectId before saving (only if not null)
  if (productId) {
    enquiry.product = productId;
  }

  await enquiry.save();

  // Enquiry update logging removed to reduce console output
  // enquiryLogger.info('Enquiry updated', {
  //   enquiryId: id,
  //   updatedBy: req.user.id,
  //   changes
  // });

  const updatedEnquiry = await Enquiry.findById(id)
    .populate('product', 'name category price')
    .populate('assignedTo', 'firstName lastName email')
    .populate('responseBy', 'firstName lastName email');

  res.json({
    success: true,
    message: 'Enquiry updated successfully',
    data: updatedEnquiry
  });
}));

// @route   DELETE /api/enquiries/:id
// @desc    Delete enquiry
// @access  Private (Users with enquiry delete permission)
router.delete('/:id', protect, authorize('enquiries', 'delete'), catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  // Validate ObjectId format
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(createValidationError('id', 'Invalid enquiry ID format'));
  }
  
  const enquiry = await Enquiry.findById(id);
  
  if (!enquiry) {
    return next(new AppError('Enquiry not found', 404));
  }

  // Enquiry deletion logging removed to reduce console output
  // enquiryLogger.info('Enquiry deleted', {
  //   enquiryId: id,
  //   deletedBy: req.user.id,
  //   enquiryData: {
  //     name: enquiry.name,
  //     email: enquiry.email,
  //     productName: enquiry.productName,
  //     status: enquiry.status
  //   }
  // });

  await Enquiry.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Enquiry deleted successfully'
  });
}));

// @route   GET /api/enquiries/stats/dashboard
// @desc    Get enquiry statistics for dashboard
// @access  Private (Admin/Manager only)
router.get('/stats/dashboard', protect, authorizeRole('admin', 'manager'), catchAsync(async (req, res, next) => {
  const stats = await Enquiry.getStatistics();
  
  // Get recent enquiries
  const recentEnquiries = await Enquiry.find()
    .populate('product', 'name')
    .sort({ createdAt: -1 })
    .limit(5)
    .select('name email subject productName status createdAt urgency');

  // Get enquiries by urgency
  const urgencyStats = await Enquiry.aggregate([
    {
      $group: {
        _id: '$urgency',
        count: { $sum: 1 }
      }
    }
  ]);

  // Dashboard statistics logging removed to reduce console output
  // enquiryLogger.info('Dashboard statistics fetched', {
  //   userId: req.user.id,
  //   statsRequested: true
  // });

  res.json({
    success: true,
    data: {
      ...stats,
      recentEnquiries,
      byUrgency: urgencyStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    }
  });
}));

module.exports = router;