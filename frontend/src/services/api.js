/**
 * API Service
 * Centralized service for making API requests
 */

const API = {
  /**
   * Get the authentication token from localStorage
   * @returns {string|null} The authentication token or null if not found
   */
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  /**
   * Get common headers for API requests
   * @param {boolean} includeAuth - Whether to include authentication headers
   * @returns {Object} Headers object
   */
  getHeaders: (includeAuth = true) => {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = API.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  },

  /**
   * Make a GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} params - URL parameters
   * @param {boolean} requiresAuth - Whether the request requires authentication
   * @returns {Promise} Promise resolving to the API response
   */
  get: async (endpoint, params = {}, requiresAuth = true) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = `${process.env.REACT_APP_BACKEND_URL}${endpoint}${queryParams ? `?${queryParams}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: API.getHeaders(requiresAuth),
      });

      return API.handleResponse(response);
    } catch (error) {
      return API.handleError(error);
    }
  },

  /**
   * Make a POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {boolean} requiresAuth - Whether the request requires authentication
   * @returns {Promise} Promise resolving to the API response
   */
  post: async (endpoint, data = {}, requiresAuth = true) => {
    try {
      const url = `${process.env.REACT_APP_BACKEND_URL}${endpoint}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: API.getHeaders(requiresAuth),
        body: JSON.stringify(data),
      });

      return API.handleResponse(response);
    } catch (error) {
      return API.handleError(error);
    }
  },

  /**
   * Make a PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {boolean} requiresAuth - Whether the request requires authentication
   * @returns {Promise} Promise resolving to the API response
   */
  put: async (endpoint, data = {}, requiresAuth = true) => {
    try {
      const url = `${process.env.REACT_APP_BACKEND_URL}${endpoint}`;
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: API.getHeaders(requiresAuth),
        body: JSON.stringify(data),
      });

      return API.handleResponse(response);
    } catch (error) {
      return API.handleError(error);
    }
  },

  /**
   * Make a DELETE request
   * @param {string} endpoint - API endpoint
   * @param {boolean} requiresAuth - Whether the request requires authentication
   * @returns {Promise} Promise resolving to the API response
   */
  delete: async (endpoint, requiresAuth = true) => {
    try {
      const url = `${process.env.REACT_APP_BACKEND_URL}${endpoint}`;
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: API.getHeaders(requiresAuth),
      });

      return API.handleResponse(response);
    } catch (error) {
      return API.handleError(error);
    }
  },

  /**
   * Handle API response
   * @param {Response} response - Fetch API response
   * @returns {Promise} Promise resolving to the parsed response data
   */
  handleResponse: async (response) => {
    const data = await response.json();
    
    if (!response.ok) {
      // Handle authentication errors
      if (response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/login';
      }
      
      return {
        success: false,
        status: response.status,
        message: data.message || 'An error occurred',
        data: null,
      };
    }
    
    return {
      success: true,
      status: response.status,
      message: data.message || 'Success',
      data: data.data || data,
      pagination: data.pagination,
    };
  },

  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Object} Error response object
   */
  handleError: (error) => {
    console.error('API Error:', error);
    
    return {
      success: false,
      status: 500,
      message: error.message || 'Network error',
      data: null,
    };
  },

  // API endpoints organized by resource
  endpoints: {
    auth: {
      login: '/api/auth/login',
      register: '/api/auth/register',
      me: '/api/auth/me',
      forgotPassword: '/api/auth/forgot-password',
      resetPassword: '/api/auth/reset-password',
    },
    users: {
      base: '/api/users',
      stats: '/api/users/stats',
      byId: (id) => `/api/users/${id}`,
      toggleStatus: (id) => `/api/users/${id}/toggle-status`,
    },
    roles: {
      base: '/api/roles',
      permissions: '/api/roles/permissions',
      byId: (id) => `/api/roles/${id}`,
    },
    products: {
      base: '/api/products',
      featured: '/api/products/featured',
      byId: (id) => `/api/products/${id}`,
      byCategory: (categoryId) => `/api/products?category=${categoryId}`,
    },
    categories: {
      base: '/api/categories',
      byId: (id) => `/api/categories/${id}`,
    },
    enquiries: {
      base: '/api/enquiries',
      stats: '/api/enquiries/stats/dashboard',
      byId: (id) => `/api/enquiries/${id}`,
      updateStatus: (id) => `/api/enquiries/${id}/status`,
    },
    emailTemplates: {
      base: '/api/email-templates',
      byType: (type) => `/api/email-templates/${type}`,
      preview: (type) => `/api/email-templates/${type}/preview`,
    },
    upload: {
      image: '/api/upload/image',
    },
  },
};

export default API;