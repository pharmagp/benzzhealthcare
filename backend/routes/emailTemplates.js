const express = require('express');
const router = express.Router();
const EmailTemplate = require('../models/EmailTemplate');
const { protect, authorizeRole, authorize } = require('../middleware/auth');
const { Logger } = require('../utils/logger');
const { AppError, catchAsync, createValidationError } = require('../middleware/errorHandler');
// Removed unused config import

// Create logger instance for email templates
const templateLogger = new Logger('email-templates');

// Validation middleware for email template data
const validateTemplateData = (req, res, next) => {
  const { subject, htmlContent, templateType } = req.body;
  const errors = [];

  if (!subject || subject.trim().length === 0) {
    errors.push('Subject is required');
  } else if (subject.length > 200) {
    errors.push('Subject cannot exceed 200 characters');
  }

  if (!htmlContent || htmlContent.trim().length < 10) {
    errors.push('HTML content is required and must be at least 10 characters');
  }

  if (templateType && !['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    errors.push('Template type must be one of: confirmation, enquiry, or contact');
  }

  // Basic HTML validation
  if (htmlContent) {
    const hasBasicStructure = htmlContent.includes('<') && htmlContent.includes('>');
    if (!hasBasicStructure) {
      errors.push('HTML content must contain valid HTML tags');
    }
  }

  if (errors.length > 0) {
    return next(createValidationError('Validation failed', errors));
  }

  next();
};

// @route   GET /api/email-templates
// @desc    Get all email templates
// @access  Private (requires email-templates:read permission)
router.get('/', protect, authorize('email-templates', 'read'), catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    templateType,
    isActive,
    sortBy = 'lastModified',
    sortOrder = 'desc'
  } = req.query;

  // Build filter object
  const filter = {};
  if (templateType) filter.templateType = templateType;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    populate: {
      path: 'modifiedBy',
      select: 'name email'
    }
  };

  // Manual pagination since paginate plugin is not installed
  const totalDocs = await EmailTemplate.countDocuments(filter);
  const templates = await EmailTemplate.find(filter)
    .populate({
      path: 'modifiedBy',
      select: 'name email'
    })
    .sort(sort)
    .limit(options.limit)
    .skip((options.page - 1) * options.limit);

  const totalPages = Math.ceil(totalDocs / options.limit);
  const hasNextPage = options.page < totalPages;
  const hasPrevPage = options.page > 1;

  const result = {
    docs: templates,
    totalDocs,
    limit: options.limit,
    page: options.page,
    totalPages,
    hasNextPage,
    hasPrevPage,
    nextPage: hasNextPage ? options.page + 1 : null,
    prevPage: hasPrevPage ? options.page - 1 : null
  };

  // Email templates retrieved logging removed to reduce console output
  // templateLogger.info('Email templates retrieved', {
  //   userId: req.user._id,
  //   count: templates.length,
  //   page: options.page,
  //   event: 'templates_retrieved'
  // });

  res.status(200).json({
    success: true,
    data: result.docs,
    pagination: {
      currentPage: result.page,
      totalPages: result.totalPages,
      totalItems: result.totalDocs,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage
    }
  });
}));

// @route   GET /api/email-templates/:templateType
// @desc    Get specific email template by type
// @access  Private (requires email-templates:read permission)
router.get('/:templateType', protect, authorize('email-templates', 'read'), catchAsync(async (req, res, next) => {
  const { templateType } = req.params;

  if (!['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  const template = await EmailTemplate.getActiveTemplate(templateType);

  if (!template) {
    return next(new AppError(`Template of type '${templateType}' not found`, 404));
  }

  // Email template retrieved logging removed to reduce console output
  // templateLogger.info('Email template retrieved', {
  //   templateType,
  //   templateId: template._id,
  //   userId: req.user._id,
  //   event: 'template_retrieved'
  // });

  res.status(200).json({
    success: true,
    data: template
  });
}));

// @route   PUT /api/email-templates/:templateType
// @desc    Update email template
// @access  Private (requires email-templates:manage permission)
router.put('/:templateType', protect, authorize('email-templates', 'manage'), validateTemplateData, catchAsync(async (req, res, next) => {
  const { templateType } = req.params;
  const { subject, htmlContent, plainTextContent, changeDescription } = req.body;

  if (!['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  const updateData = {
    subject: subject.trim(),
    htmlContent: htmlContent.trim()
  };

  if (plainTextContent) {
    updateData.plainTextContent = plainTextContent.trim();
  }

  const template = await EmailTemplate.updateWithVersioning(
    templateType,
    updateData,
    req.user._id,
    changeDescription || `Template updated by ${req.user.name}`
  );

  await template.populate('modifiedBy', 'name email');

  // Email template updated logging removed to reduce console output
  // templateLogger.info('Email template updated', {
  //   templateType,
  //   templateId: template._id,
  //   version: template.version,
  //   userId: req.user._id,
  //   changes: changeDescription,
  //   event: 'template_updated'
  // });

  res.status(200).json({
    success: true,
    message: 'Template updated successfully',
    data: template
  });
}));

// @route   GET /api/email-templates/:templateType/history
// @desc    Get template change history
// @access  Private (requires email-templates:read permission)
router.get('/:templateType/history', protect, authorize('email-templates', 'read'), catchAsync(async (req, res, next) => {
  const { templateType } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!['confirmation', 'enquiry'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  const template = await EmailTemplate.findOne({ templateType })
    .populate('changeLog.modifiedBy', 'name email')
    .select('changeLog templateType');

  if (!template) {
    return next(new AppError(`Template of type '${templateType}' not found`, 404));
  }

  // Sort change log by version (newest first)
  const sortedChangeLog = template.changeLog.sort((a, b) => b.version - a.version);

  // Implement pagination for change log
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedHistory = sortedChangeLog.slice(startIndex, endIndex);

  const totalPages = Math.ceil(sortedChangeLog.length / limit);

  // Template history retrieved logging removed to reduce console output
  // templateLogger.info('Template history retrieved', {
  //   templateType,
  //   templateId: template._id,
  //   userId: req.user._id,
  //   historyCount: paginatedHistory.length,
  //   event: 'template_history_retrieved'
  // });

  res.status(200).json({
    success: true,
    data: paginatedHistory,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalItems: sortedChangeLog.length,
      hasNextPage: endIndex < sortedChangeLog.length,
      hasPrevPage: page > 1
    }
  });
}));

// @route   POST /api/email-templates/:templateType/preview
// @desc    Preview template with sample data
// @access  Private (Admin/Manager only)
router.post('/:templateType/preview', protect, authorize('email-templates', 'read'), catchAsync(async (req, res, next) => {
  const { templateType } = req.params;
  const { variables = {}, customContent } = req.body;

  if (!['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  let template;
  
  if (customContent) {
    // Preview custom content
    template = {
      subject: customContent.subject || 'Preview Subject',
      htmlContent: customContent.htmlContent || '<p>Preview content</p>',
      plainTextContent: customContent.plainTextContent || 'Preview content',
      render: function(vars) {
        let renderedSubject = this.subject;
        let renderedHtml = this.htmlContent;
        let renderedPlainText = this.plainTextContent;

        Object.keys(vars).forEach(key => {
          const regex = new RegExp(`{{${key}}}`, 'g');
          const value = vars[key] || '';
          
          renderedSubject = renderedSubject.replace(regex, value);
          renderedHtml = renderedHtml.replace(regex, value);
          renderedPlainText = renderedPlainText.replace(regex, value);
        });

        return {
          subject: renderedSubject,
          html: renderedHtml,
          text: renderedPlainText
        };
      }
    };
  } else {
    // Preview existing template
    template = await EmailTemplate.getActiveTemplate(templateType);
    
    if (!template) {
      return next(new AppError(`Template of type '${templateType}' not found`, 404));
    }
  }

  // Default sample variables
  const sampleVariables = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    company: 'Sample Company Inc.',
    productName: 'Mercedes-Benz C-Class',
    subject: 'Product Information Request',
    message: 'I am interested in learning more about this product. Could you please provide detailed specifications and pricing information?',
    urgency: 'medium',
    submissionDate: new Date().toLocaleString(),
    dashboardUrl: process.env.FRONTEND_URL,
    ...variables
  };

  const renderedTemplate = template.render(sampleVariables);

  // Template preview generated logging removed to reduce console output
  // templateLogger.info('Template preview generated', {
  //   templateType,
  //   userId: req.user._id,
  //   hasCustomContent: !!customContent,
  //   event: 'template_preview'
  // });

  res.status(200).json({
    success: true,
    data: {
      rendered: renderedTemplate,
      variables: sampleVariables,
      templateInfo: {
        type: templateType,
        version: template.version || 'custom',
        lastModified: template.lastModified || new Date()
      }
    }
  });
}));

// @route   GET /api/email-templates/:templateType/variables
// @desc    Get available variables for template
// @access  Private (requires email-templates:read permission)
router.get('/:templateType/variables', protect, authorize('email-templates', 'read'), catchAsync(async (req, res, next) => {
  const { templateType } = req.params;

  if (!['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  const template = await EmailTemplate.findOne({ templateType }).select('variables');

  if (!template) {
    return next(new AppError(`Template of type '${templateType}' not found`, 404));
  }

  res.status(200).json({
    success: true,
    data: template.variables
  });
}));

// @route   POST /api/email-templates/:templateType/restore
// @desc    Restore template to a previous version
// @access  Private (requires email-templates:manage permission)
router.post('/:templateType/restore/:version', protect, authorize('email-templates', 'manage'), catchAsync(async (req, res, next) => {
  const { templateType, version } = req.params;
  const { changeDescription } = req.body;

  if (!['confirmation', 'enquiry', 'contact'].includes(templateType)) {
    return next(new AppError('Invalid template type', 400));
  }

  const template = await EmailTemplate.findOne({ templateType });

  if (!template) {
    return next(new AppError(`Template of type '${templateType}' not found`, 404));
  }

  const targetVersion = template.changeLog.find(log => log.version === parseInt(version));

  if (!targetVersion) {
    return next(new AppError(`Version ${version} not found in template history`, 404));
  }

  const updateData = {
    subject: targetVersion.previousContent.subject,
    htmlContent: targetVersion.previousContent.htmlContent,
    plainTextContent: targetVersion.previousContent.plainTextContent
  };

  const updatedTemplate = await EmailTemplate.updateWithVersioning(
    templateType,
    updateData,
    req.user._id,
    changeDescription || `Restored to version ${version} by ${req.user.name}`
  );

  await updatedTemplate.populate('modifiedBy', 'name email');

  // Template restored logging removed to reduce console output
  // templateLogger.info('Template restored', {
  //   templateType,
  //   templateId: template._id,
  //   restoredToVersion: version,
  //   newVersion: updatedTemplate.version,
  //   userId: req.user._id,
  //   event: 'template_restored'
  // });

  res.status(200).json({
    success: true,
    message: `Template restored to version ${version}`,
    data: updatedTemplate
  });
}));

module.exports = router;