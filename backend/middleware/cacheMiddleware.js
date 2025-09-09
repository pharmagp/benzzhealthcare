const NodeCache = require('node-cache');
const { Logger } = require('../utils/logger');

const cacheLogger = new Logger('cache-middleware');

// Create cache instances with different TTL for different data types

const dashboardCache = new NodeCache({ 
  stdTTL: 180, // 3 minutes for dashboard data (more frequent updates)
  checkperiod: 60,
  useClones: false
});

const reportCache = new NodeCache({ 
  stdTTL: 900, // 15 minutes for reports (less frequent updates)
  checkperiod: 120,
  useClones: false
});

// Cache key generators
const generateCacheKey = (prefix, params) => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((result, key) => {
      result[key] = params[key];
      return result;
    }, {});
  
  return `${prefix}:${JSON.stringify(sortedParams)}`;
};



// Cache middleware factory
const createCacheMiddleware = (cacheInstance, keyGenerator, options = {}) => {
  const { 
    skipCache = false, 
    customTTL = null,
    skipCacheCondition = null 
  } = options;
  
  return (req, res, next) => {
    // Skip cache if specified or condition is met
    if (skipCache || (skipCacheCondition && skipCacheCondition(req))) {
      return next();
    }
    
    const cacheKey = keyGenerator(req);
    
    try {
      // Try to get data from cache
      const cachedData = cacheInstance.get(cacheKey);
      
      if (cachedData) {
        cacheLogger.info(`Cache hit for key: ${cacheKey}`);
        
        // Add cache headers
        res.set({
          'X-Cache': 'HIT',
          'X-Cache-Key': cacheKey,
          'Cache-Control': 'public, max-age=300'
        });
        
        return res.status(200).json({
          success: true,
          cached: true,
          data: cachedData,
          timestamp: new Date().toISOString()
        });
      }
      
      cacheLogger.info(`Cache miss for key: ${cacheKey}`);
      
      // Store original res.json to intercept response
      const originalJson = res.json;
      
      res.json = function(data) {
        // Cache the response data if it's successful
        if (res.statusCode === 200 && data && data.success) {
          const ttl = customTTL || cacheInstance.options.stdTTL;
          cacheInstance.set(cacheKey, data.data, ttl);
          cacheLogger.info(`Cached data for key: ${cacheKey} with TTL: ${ttl}s`);
        }
        
        // Add cache headers
        res.set({
          'X-Cache': 'MISS',
          'X-Cache-Key': cacheKey,
          'Cache-Control': 'public, max-age=300'
        });
        
        // Call original json method
        return originalJson.call(this, data);
      };
      
      next();
    } catch (error) {
      cacheLogger.error(`Cache error for key ${cacheKey}:`, error);
      // Continue without cache on error
      next();
    }
  };
};

// Specific cache middleware instances

const cacheDashboard = createCacheMiddleware(dashboardCache, generateCacheKey, {
  customTTL: 180 // 3 minutes
});

const cacheReports = createCacheMiddleware(reportCache, generateCacheKey, {
  customTTL: 900 // 15 minutes
});

// Cache invalidation functions

const invalidateDashboardCache = () => {
  try {
    dashboardCache.flushAll();
    cacheLogger.info('Invalidated all dashboard cache');
    return true;
  } catch (error) {
    cacheLogger.error('Error invalidating dashboard cache:', error);
    return false;
  }
};

const invalidateAllCaches = () => {
  try {
    dashboardCache.flushAll();
    reportCache.flushAll();
    cacheLogger.info('Invalidated all caches');
    return true;
  } catch (error) {
    cacheLogger.error('Error invalidating all caches:', error);
    return false;
  }
};

// Cache statistics
const getCacheStats = () => {
  return {
    dashboard: {
      keys: dashboardCache.keys().length,
      hits: dashboardCache.getStats().hits,
      misses: dashboardCache.getStats().misses,
      ksize: dashboardCache.getStats().ksize,
      vsize: dashboardCache.getStats().vsize
    },
    reports: {
      keys: reportCache.keys().length,
      hits: reportCache.getStats().hits,
      misses: reportCache.getStats().misses,
      ksize: reportCache.getStats().ksize,
      vsize: reportCache.getStats().vsize
    }
  };
};

// Middleware to invalidate cache on data changes
const invalidateCacheOnChange = (cacheType = 'dashboard') => {
  return (req, res, next) => {
    // Store original res.json to intercept response
    const originalJson = res.json;
    
    res.json = function(data) {
      // Invalidate cache if the operation was successful
      if (res.statusCode >= 200 && res.statusCode < 300 && data && data.success) {
        switch (cacheType) {
          case 'dashboard':
            invalidateDashboardCache();
            break;
          case 'all':
            invalidateAllCaches();
            break;
        }
      }
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
};

module.exports = {
  cacheDashboard,
  cacheReports,
  invalidateDashboardCache,
  invalidateAllCaches,
  invalidateCacheOnChange,
  getCacheStats,
  generateCacheKey
};