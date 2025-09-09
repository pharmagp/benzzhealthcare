import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { 
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiMail,
  FiClock,
  FiTrash2,
  FiX
} from 'react-icons/fi';

const DashboardEnquiries = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
    limit: 10
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [enquiryToDelete, setEnquiryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Filter and search states
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    urgency: '',
    dateFrom: '',
    dateTo: ''
  });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [pollingInterval, setPollingInterval] = useState(null);

  // Check if user has access to enquiries
  const hasEnquiryAccess = useCallback(() => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format - check for admin/manager roles OR if user has enquiry permissions
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    // Check if user has enquiries read permissions
    const hasEnquiryPermission = user.role.permissions?.some((permission) => 
      permission.resource === 'enquiries' && 
      ['read', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasEnquiryPermission;
  }, [user]);



  const fetchEnquiries = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        sortBy,
        sortOrder,
        ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value))
      });

      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/enquiries?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch enquiries');
      }

      const data = await response.json();
      setEnquiries(data.data.enquiries || []);
      setPagination(data.data.pagination);
      setStats(data.data.statistics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch enquiries');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.limit, sortBy, sortOrder, filters]);

  // Function to fetch only stats for real-time updates
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/enquiries/stats/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats({
          total: data.data.total,
          pending: data.data.pending,
          inProgress: data.data.inProgress,
          completed: data.data.completed,
          today: data.data.today,
          byStatus: data.data.byStatus
        });
      }
    } catch (err) {
      // Silently fail for background updates
    }
  };

  // Start real-time polling
  const startPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }
    const interval = setInterval(fetchStats, 5000); // Poll every 5 seconds
    setPollingInterval(interval);
  }, [pollingInterval]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  }, [pollingInterval]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchEnquiries();
    }
  }, [isAuthenticated, fetchEnquiries]);

  // Start polling when component mounts and user has access
  useEffect(() => {
    if (hasEnquiryAccess()) {
      startPolling();
    }

    // Cleanup polling on unmount
    return () => {
      stopPolling();
    };
  }, [hasEnquiryAccess, startPolling, stopPolling]);

  // Handle page visibility changes to optimize polling
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else if (hasEnquiryAccess()) {
        startPolling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [hasEnquiryAccess, startPolling, stopPolling]);



  const updateEnquiry = async (id, updates, showMessage = true) => {
    try {

      setError('');
      setSuccessMessage('');
      
      // Auto-sync email status based on status changes
      if (updates.status) {
        if (updates.status === 'responded' || updates.status === 'closed') {
          updates.emailSent = true;
        }
      }
      
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/enquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update enquiry (${response.status})`);
      }

      const data = await response.json();
      setEnquiries(prev => prev.map(enquiry => 
        enquiry._id === id ? data.data : enquiry
      ));
      setSelectedEnquiry(data.data);
      
      // Show success message
      if (showMessage) {
        if (updates.status) {
          const message = `Status successfully updated to ${updates.status.replace('_', ' ')}`;
          setSuccessMessage(message);
          toast.success(message);
        } else {
          setSuccessMessage('Enquiry updated successfully');
          toast.success('Enquiry updated successfully');
        }
        setTimeout(() => setSuccessMessage(''), 3000);
      }
      
      // Update stats immediately when status changes
      if (updates.status && stats) {
        const updatedStats = { ...stats };
        const oldEnquiry = enquiries.find(e => e._id === id);
        
        if (oldEnquiry && oldEnquiry.status !== updates.status) {
          // Decrease count for old status
          if (updatedStats.byStatus[oldEnquiry.status]) {
            updatedStats.byStatus[oldEnquiry.status] -= 1;
          }
          
          // Increase count for new status
          if (!updatedStats.byStatus[updates.status]) {
            updatedStats.byStatus[updates.status] = 0;
          }
          updatedStats.byStatus[updates.status] += 1;
          
          setStats(updatedStats);
        }
      }
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update enquiry';
      setError(errorMessage);
      toast.error(errorMessage);
      // Error logged silently
      setTimeout(() => setError(''), 5000);
      return false;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'bg-purple-100 text-purple-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'responded': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };



  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Check if user can update enquiries
  const canUpdateEnquiries = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format - check for admin/manager roles OR if user has enquiry update permissions
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    // Check if user has enquiries update/manage permissions
    const hasUpdatePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'enquiries' && 
      ['update', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasUpdatePermission;
  };

  // Check if user can delete enquiries
  const canDeleteEnquiries = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format - check for admin/manager roles OR if user has enquiry delete permissions
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    // Check if user has enquiries delete/manage permissions
    const hasDeletePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'enquiries' && 
      ['delete', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasDeletePermission;
  };

  // Handle delete enquiry
  const handleDeleteEnquiry = async (enquiry) => {
    setEnquiryToDelete(enquiry);
    setShowDeleteConfirm(true);
  };

  // Confirm delete enquiry
  const confirmDeleteEnquiry = async () => {
    if (!enquiryToDelete) return;
    
    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');
      
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/enquiries/${enquiryToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete enquiry');
      }
      
      setSuccessMessage('Enquiry deleted successfully');
      toast.success('Enquiry deleted successfully');
      setShowDeleteConfirm(false);
      setEnquiryToDelete(null);
      
      // Refresh enquiries list
      await fetchEnquiries(pagination.current);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete enquiry';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setEnquiryToDelete(null);
  };

  // Check user role - handle both string and object role types
  const getUserRole = () => {
    if (!user || !user.role) return null;
    return typeof user.role === 'string' ? user.role : user.role.name;
  };

  const userRole = getUserRole();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Access denied for users without proper permissions
  if (!hasEnquiryAccess()) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <FiMail className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You need admin or manager privileges to view enquiries.
            </p>
            <p className="text-sm text-gray-500">Your role: {userRole || 'None'}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Enquiries Management</h1>
            <p className="text-gray-600">Manage customer enquiries and responses</p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {successMessage}
          </div>
        )}

        {/* Summary Section */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {/* Total Enquiries */}
            <div className="bg-white rounded-lg shadow-md border-l-4 border-blue-500 p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-gray-800 mb-1">Total Enquiries</h3>
                  <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                  <p className="text-xs text-gray-600 mt-1">All enquiries</p>
                </div>
                <div className="p-2 bg-blue-100 rounded-full flex-shrink-0">
                  <FiMail className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Today's Enquiries */}
            <div className="bg-white rounded-lg shadow-md border-l-4 border-green-500 p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-gray-800 mb-1">Today</h3>
                  <p className="text-2xl font-bold text-green-600">{stats.today}</p>
                  <p className="text-xs text-gray-600 mt-1">New today</p>
                </div>
                <div className="p-2 bg-green-100 rounded-full flex-shrink-0">
                  <FiClock className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>

            {/* Status Cards */}
            {Object.entries(stats.byStatus || {}).map(([status, count]) => (
              <div key={status} className="bg-white rounded-lg shadow-md border-l-4 border-gray-400 p-4 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-800 mb-1 capitalize">
                      {status.replace('_', ' ')}
                    </h3>
                    <p className="text-2xl font-bold text-gray-600">{count}</p>
                    <p className="text-xs text-gray-600 mt-1">Enquiries</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5" />
              <input
                type="text"
                placeholder="Search enquiries..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="responded">Responded</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Urgency Filter */}
            <select
              value={filters.urgency}
              onChange={(e) => setFilters(prev => ({ ...prev, urgency: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Urgency</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            {/* Date From */}
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            {/* Date To */}
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Enquiries Table - Desktop */}
        <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('createdAt')}>
                      No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Urgency
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {enquiries.map((enquiry, index) => (
                    <tr key={enquiry._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {(pagination.current - 1) * pagination.limit + index + 1}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 truncate" title={enquiry.company || 'N/A'}>
                          {enquiry.company || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 truncate" title={enquiry.productName}>
                          {enquiry.productName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 truncate" title={enquiry.email}>
                          {enquiry.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(enquiry.status)}`}>
                          {enquiry.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUrgencyColor(enquiry.urgency)}`}>
                          {enquiry.urgency}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(enquiry.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => {
                              setSelectedEnquiry(enquiry);
                              setShowModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="View enquiry"
                          >
                            <FiEye className="h-4 w-4" />
                          </button>
                          {canDeleteEnquiries() && (
                            <button
                              onClick={() => handleDeleteEnquiry(enquiry)}
                              className="text-red-600 hover:text-red-900 p-1"
                              title="Delete enquiry"
                            >
                              <FiTrash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Enquiries Cards - Mobile/Tablet */}
        <div className="lg:hidden space-y-3 sm:space-y-4">
          {isLoading ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8">
              <div className="flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8 text-center">
              <FiMail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No enquiries found</p>
            </div>
          ) : (
            enquiries.map((enquiry, index) => (
              <div key={enquiry._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <div className="text-sm font-medium text-gray-500 flex-shrink-0">
                        #{(pagination.current - 1) * pagination.limit + index + 1}
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(enquiry.status)} flex-shrink-0`}>
                        {enquiry.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUrgencyColor(enquiry.urgency)} flex-shrink-0`}>
                        {enquiry.urgency}
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-medium text-gray-900 break-words mb-1">
                      {enquiry.productName}
                    </div>
                    <div className="text-sm text-gray-600 break-words">
                      {enquiry.company || 'N/A'}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 flex-shrink-0">
                    <button
                      onClick={() => {
                        setSelectedEnquiry(enquiry);
                        setShowModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-50 transition-colors"
                      title="View enquiry"
                    >
                      <FiEye className="h-4 w-4" />
                    </button>
                    {canDeleteEnquiries() && (
                      <button
                        onClick={() => handleDeleteEnquiry(enquiry)}
                        className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-50 transition-colors"
                        title="Delete enquiry"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                  <div className="min-w-0">
                    <div className="text-gray-500 mb-1">Email</div>
                    <div className="text-gray-900 break-all" title={enquiry.email}>{enquiry.email}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-gray-500 mb-1">Date</div>
                    <div className="text-gray-900">{new Date(enquiry.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((pagination.current - 1) * pagination.limit) + 1} to {Math.min(pagination.current * pagination.limit, pagination.total)} of {pagination.total} results
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => fetchEnquiries(pagination.current - 1)}
                disabled={pagination.current === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => fetchEnquiries(page)}
                  className={`px-3 py-2 border rounded-lg text-sm font-medium ${
                    page === pagination.current
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => fetchEnquiries(pagination.current + 1)}
                disabled={pagination.current === pagination.pages}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && enquiries.length === 0 && (
          <div className="text-center py-12">
            <FiMail className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No enquiries found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {Object.values(filters).some(f => f) ? 'Try adjusting your search or filter criteria.' : 'No enquiries have been submitted yet.'}
            </p>
          </div>
        )}

        {/* Enquiry Detail Modal */}
        {showModal && selectedEnquiry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto mx-2 sm:mx-4">
              <div className="p-4 sm:p-6">
                <div className="flex justify-between items-center mb-4 sm:mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Enquiry Details</h2>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSelectedEnquiry(null);
                    }}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded transition-colors"
                  >
                    <FiX className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {/* Customer Information */}
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Customer Information</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Name</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Phone</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.phone}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Company</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.company || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Enquiry Information */}
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Enquiry Information</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Product</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.productName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Subject</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.subject}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Quantity</label>
                        <p className="text-sm text-gray-900">{selectedEnquiry.quantity}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Status</label>
                        {canUpdateEnquiries() ? (
                          <select
                            value={selectedEnquiry.status}
                            onChange={(e) => {
                              const newStatus = e.target.value;
                              updateEnquiry(selectedEnquiry._id, { status: newStatus });
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          >
                            <option value="new">New</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="responded">Responded</option>
                            <option value="closed">Closed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        ) : (
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedEnquiry.status)}`}>
                            {selectedEnquiry.status.replace('_', ' ')}
                          </span>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Urgency</label>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getUrgencyColor(selectedEnquiry.urgency)}`}>
                          {selectedEnquiry.urgency}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Message</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{selectedEnquiry.message}</p>
                  </div>
                </div>

                {/* Admin Notes */}
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Admin Notes</h3>
                  <textarea
                    value={selectedEnquiry.adminNotes || ''}
                    onChange={(e) => {
                      setSelectedEnquiry(prev => prev ? { ...prev, adminNotes: e.target.value } : null);
                    }}
                    onBlur={(e) => {
                      if (canUpdateEnquiries()) {
                        updateEnquiry(selectedEnquiry._id, { adminNotes: e.target.value }, false);
                      }
                    }}
                    placeholder={canUpdateEnquiries() ? "Add internal notes about this enquiry..." : "You don't have permission to edit notes"}
                    rows={4}
                    disabled={!canUpdateEnquiries()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
                  />
                  {!canUpdateEnquiries() && (
                    <p className="text-xs text-gray-500 mt-2">You don't have permission to update enquiry notes</p>
                  )}
                </div>

                <div className="mt-6 sm:mt-8 flex justify-end pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSelectedEnquiry(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm w-full sm:w-auto"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={showDeleteConfirm}
          title="Delete Enquiry"
          message={enquiryToDelete ? `Are you sure you want to delete this enquiry from ${enquiryToDelete.name}? This action cannot be undone.` : ""}
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={confirmDeleteEnquiry}
          onClose={cancelDelete}
          isLoading={deleting}
          type="danger"
        />
      </div>
    </DashboardLayout>
  );
};

export default DashboardEnquiries;