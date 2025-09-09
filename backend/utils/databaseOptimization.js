const mongoose = require('mongoose');
const { Logger } = require('./logger');

const dbLogger = new Logger('database-optimization');

/**
 * Database connection optimization
 */
const optimizeDatabaseConnection = () => {
  // Set mongoose options for better performance
  mongoose.set('bufferCommands', false);
  mongoose.set('bufferMaxEntries', 0);
  
  // Connection pool optimization
  const connectionOptions = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    bufferCommands: false, // Disable mongoose buffering
    bufferMaxEntries: 0, // Disable mongoose buffering
    useNewUrlParser: true,
    useUnifiedTopology: true
  };
  
  return connectionOptions;
};

/**
 * Query optimization helpers
 */
const queryOptimizations = {
  // Use lean() for read-only operations
  enableLeanQueries: (query) => {
    return query.lean();
  },
  
  // Add proper field selection
  selectFields: (query, fields) => {
    return query.select(fields);
  },
  
  // Add pagination with proper limits
  addPagination: (query, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    return query.skip(skip).limit(Math.min(limit, 100)); // Max 100 items per page
  },
  
  // Add proper sorting with indexes
  addSorting: (query, sortField = 'date', sortOrder = -1) => {
    const sortObj = {};
    sortObj[sortField] = sortOrder;
    return query.sort(sortObj);
  }
};

module.exports = {
  optimizeDatabaseConnection,
  queryOptimizations
};