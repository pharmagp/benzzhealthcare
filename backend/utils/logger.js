const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Log levels
const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

// Create log entry
const createLogEntry = (level, message, meta = {}) => {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    meta,
    pid: process.pid
  };
};

// Write log to file
const writeToFile = (filename, logEntry) => {
  const logPath = path.join(logsDir, filename);
  const logLine = JSON.stringify(logEntry) + '\n';
  
  fs.appendFile(logPath, logLine, (err) => {
    if (err) {
      console.error('Failed to write to log file:', err);
    }
  });
};

// Logger class
class Logger {
  constructor(module = 'app') {
    this.module = module;
  }

  error(message, meta = {}) {
    const logEntry = createLogEntry(LOG_LEVELS.ERROR, message, {
      ...meta,
      module: this.module
    });
    
    console.error(`[${logEntry.timestamp}] ERROR [${this.module}]:`, message, meta);
    writeToFile('error.log', logEntry);
    writeToFile('combined.log', logEntry);
  }

  warn(message, meta = {}) {
    const logEntry = createLogEntry(LOG_LEVELS.WARN, message, {
      ...meta,
      module: this.module
    });
    
    console.warn(`[${logEntry.timestamp}] WARN [${this.module}]:`, message, meta);
    writeToFile('combined.log', logEntry);
  }

  info(message, meta = {}) {
    const logEntry = createLogEntry(LOG_LEVELS.INFO, message, {
      ...meta,
      module: this.module
    });
    
    console.log(`[${logEntry.timestamp}] INFO [${this.module}]:`, message, meta);
    writeToFile('combined.log', logEntry);
  }

  debug(message, meta = {}) {
    if (process.env.NODE_ENV === 'development') {
      const logEntry = createLogEntry(LOG_LEVELS.DEBUG, message, {
        ...meta,
        module: this.module
      });
      
      console.log(`[${logEntry.timestamp}] DEBUG [${this.module}]:`, message, meta);
      writeToFile('debug.log', logEntry);
    }
  }

  // Log enquiry-specific events
  enquiryCreated(enquiryId, userEmail, productName) {
    this.info('Enquiry created', {
      enquiryId,
      userEmail,
      productName,
      event: 'enquiry_created'
    });
  }

  enquiryUpdated(enquiryId, updatedBy, changes) {
    this.info('Enquiry updated', {
      enquiryId,
      updatedBy,
      changes,
      event: 'enquiry_updated'
    });
  }

  emailSent(type, recipient, enquiryId) {
    this.info('Email sent', {
      type, // 'confirmation' or 'notification'
      recipient,
      enquiryId,
      event: 'email_sent'
    });
  }

  emailFailed(type, recipient, enquiryId, error) {
    this.error('Email failed', {
      type,
      recipient,
      enquiryId,
      error: error.message,
      event: 'email_failed'
    });
  }
}

// Create default logger instance
const logger = new Logger();

// Export both the Logger class and default instance
module.exports = {
  Logger,
  logger,
  LOG_LEVELS
};