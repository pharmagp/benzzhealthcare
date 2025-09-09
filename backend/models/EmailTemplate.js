const mongoose = require('mongoose');

const emailTemplateSchema = new mongoose.Schema({
  templateType: {
    type: String,
    required: [true, 'Template type is required'],
    enum: {
      values: ['confirmation', 'enquiry', 'contact'],
      message: 'Template type must be one of: confirmation, enquiry, or contact'
    },
    unique: true
  },
  subject: {
    type: String,
    required: [true, 'Subject line is required'],
    trim: true,
    maxlength: [200, 'Subject line cannot exceed 200 characters']
  },
  htmlContent: {
    type: String,
    required: [true, 'HTML content is required'],
    validate: {
      validator: function(content) {
        // Basic HTML validation - ensure it contains some basic structure
        return content && content.length > 10;
      },
      message: 'HTML content must be at least 10 characters long'
    }
  },
  plainTextContent: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  version: {
    type: Number,
    default: 1
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  modifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Modified by user ID is required']
  },
  changeLog: [{
    version: {
      type: Number,
      required: true
    },
    changes: {
      type: String,
      required: true
    },
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    previousContent: {
      subject: String,
      htmlContent: String,
      plainTextContent: String
    }
  }],
  variables: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    example: {
      type: String,
      required: true
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for efficient querying (templateType already has unique index)
emailTemplateSchema.index({ isActive: 1 });
emailTemplateSchema.index({ lastModified: -1 });

// Virtual for formatted last modified date
emailTemplateSchema.virtual('formattedLastModified').get(function() {
  return this.lastModified.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Pre-save middleware to handle versioning
emailTemplateSchema.pre('save', function(next) {
  if (this.isModified('htmlContent') || this.isModified('subject') || this.isModified('plainTextContent')) {
    // Only increment version if content actually changed
    if (!this.isNew) {
      this.version += 1;
      this.lastModified = new Date();
    }
  }
  next();
});

// Static method to get active template by type
emailTemplateSchema.statics.getActiveTemplate = function(templateType) {
  return this.findOne({ 
    templateType: templateType, 
    isActive: true 
  }).populate('modifiedBy', 'name email');
};

// Static method to create new version with change tracking
emailTemplateSchema.statics.updateWithVersioning = async function(templateType, updateData, userId, changeDescription) {
  const template = await this.findOne({ templateType, isActive: true });
  
  if (!template) {
    throw new Error(`Template of type '${templateType}' not found`);
  }

  // Store previous content for change log
  const previousContent = {
    subject: template.subject,
    htmlContent: template.htmlContent,
    plainTextContent: template.plainTextContent
  };

  // Add to change log
  template.changeLog.push({
    version: template.version + 1,
    changes: changeDescription || 'Template updated',
    modifiedBy: userId,
    modifiedAt: new Date(),
    previousContent
  });

  // Update template content
  if (updateData.subject !== undefined) template.subject = updateData.subject;
  if (updateData.htmlContent !== undefined) template.htmlContent = updateData.htmlContent;
  if (updateData.plainTextContent !== undefined) template.plainTextContent = updateData.plainTextContent;
  
  template.modifiedBy = userId;
  
  return await template.save();
};

// Instance method to render template with variables
emailTemplateSchema.methods.render = function(variables = {}) {
  let renderedSubject = this.subject;
  let renderedHtml = this.htmlContent;
  let renderedPlainText = this.plainTextContent || '';

  // Replace variables in the format {{variableName}}
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    const value = variables[key] || '';
    
    renderedSubject = renderedSubject.replace(regex, value);
    renderedHtml = renderedHtml.replace(regex, value);
    renderedPlainText = renderedPlainText.replace(regex, value);
  });

  return {
    subject: renderedSubject,
    html: renderedHtml,
    text: renderedPlainText
  };
};

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema);