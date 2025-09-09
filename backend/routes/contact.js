const express = require('express');
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');
const { AppError, catchAsync } = require('../middleware/errorHandler');
const EmailTemplate = require('../models/EmailTemplate');
const { Logger } = require('../utils/logger');

const router = express.Router();

// Create logger instance for contact forms
const contactLogger = new Logger('contact');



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

// Dynamic email template functions for contact
const getContactEmailTemplate = async (contactData) => {
  try {
    const template = await EmailTemplate.getActiveTemplate('contact');
    if (!template) {
      // Fallback to default template if none found
      return {
        subject: `Thank you for contacting us - ${contactData.name}`,
        html: `<p>Dear ${contactData.name},</p><p>Thank you for reaching out to Benzz Healthcare. We have received your message and will get back to you within 24 hours.</p><p>Your message: ${contactData.message}</p>`
      };
    }

    // Prepare variables for template rendering
    const variables = {
      name: contactData.name,
      email: contactData.email,
      message: contactData.message,
      submissionDate: new Date().toLocaleString(),
      dashboardUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
    };

    return template.render(variables);
  } catch (error) {
    contactLogger.error('Error getting contact email template', { error: error.message, email: contactData.email });
    // Return fallback template
    return {
      subject: `Thank you for contacting us - ${contactData.name}`,
      html: `<p>Dear ${contactData.name},</p><p>Thank you for reaching out to Benzz Healthcare. We have received your message and will get back to you within 24 hours.</p><p>Your message: ${contactData.message}</p>`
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

// Validation middleware
const validateContactForm = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters')
];

// @route   POST /api/contact
// @desc    Send contact form message
// @access  Public
router.post('/', validateContactForm, catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { name, email, message } = req.body;

  // Sanitize inputs
  const sanitizedName = name.trim();
  const sanitizedEmail = email.toLowerCase().trim();
  const sanitizedMessage = message.trim();

  // Initialize email status variables
  let adminEmailSent = false;
  let customerEmailSent = false;

  // Send confirmation email to customer using template
  try {
    const contactData = {
      name: sanitizedName,
      email: sanitizedEmail,
      message: sanitizedMessage
    };
    
    const customerTemplate = await getContactEmailTemplate(contactData);
    customerEmailSent = await sendEmail(sanitizedEmail, customerTemplate);
    
    if (customerEmailSent) {
      contactLogger.info('Contact confirmation email sent', {
        recipient: sanitizedEmail,
        name: sanitizedName,
        event: 'contact_confirmation_sent'
      });
    } else {
      contactLogger.error('Contact confirmation email failed', {
        recipient: sanitizedEmail,
        name: sanitizedName,
        event: 'contact_confirmation_failed'
      });
    }
  } catch (error) {
    contactLogger.error('Contact confirmation email error', {
      recipient: sanitizedEmail,
      name: sanitizedName,
      error: error.message,
      event: 'contact_confirmation_error'
    });
  }

  // Create admin notification template (hardcoded for now as it's internal)
  const adminEmailTemplate = {
    subject: `New Contact Form Submission from ${sanitizedName}`,
    html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0; font-size: 24px;">New Contact Form Submission</h1>
          <div style="width: 50px; height: 3px; background: linear-gradient(to right, #2563eb, #f97316); margin: 10px auto;"></div>
        </div>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #374151; margin: 0 0 15px 0; font-size: 18px;">Contact Details</h3>
          <p style="margin: 8px 0; color: #4b5563;"><strong>Name:</strong> ${sanitizedName}</p>
          <p style="margin: 8px 0; color: #4b5563;"><strong>Email:</strong> ${sanitizedEmail}</p>
          <p style="margin: 8px 0; color: #4b5563;"><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px;">
          <h3 style="color: #374151; margin: 0 0 15px 0; font-size: 18px;">Message</h3>
          <p style="color: #4b5563; line-height: 1.6; margin: 0;">${sanitizedMessage}</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px; margin: 0;">This message was sent from the Benzz Healthcare contact form</p>
        </div>
      </div>
    </div>
    `,
    text: `
    New Contact Form Submission
    
    Name: ${sanitizedName}
    Email: ${sanitizedEmail}
    Submitted: ${new Date().toLocaleString()}
    
    Message:
    ${sanitizedMessage}
    
    This message was sent from the Benzz Healthcare contact form.
    `
  };

  // Send email to admin
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@benzzhealthcare.com';
    adminEmailSent = await sendEmail(adminEmail, adminEmailTemplate);
    
    if (adminEmailSent) {
      contactLogger.info('Admin notification email sent', {
        recipient: adminEmail,
        name: sanitizedName,
        event: 'admin_notification_sent'
      });
    } else {
      contactLogger.error('Admin notification email failed', {
        recipient: adminEmail,
        name: sanitizedName,
        event: 'admin_notification_failed'
      });
    }
  } catch (error) {
    contactLogger.error('Admin notification email error', {
       recipient: process.env.ADMIN_EMAIL || 'admin@benzzhealthcare.com',
       name: sanitizedName,
       error: error.message,
       event: 'admin_notification_error'
     });
   }



  // Log the contact form submission
  console.log(`Contact form submission: ${sanitizedName} (${sanitizedEmail}) - Admin email: ${adminEmailSent ? 'sent' : 'failed'}, Customer email: ${customerEmailSent ? 'sent' : 'failed'}`);

  // Return success response
  res.status(200).json({
    success: true,
    message: 'Your message has been sent successfully. We will get back to you soon!',
    data: {
      name: sanitizedName,
      email: sanitizedEmail,
      submittedAt: new Date().toISOString(),
      emailStatus: {
        adminNotified: adminEmailSent,
        confirmationSent: customerEmailSent
      }
    }
  });
}));

module.exports = router;