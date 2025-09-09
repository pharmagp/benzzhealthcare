import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import { 
  FiShield, 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiSearch, 
  FiUsers,
  FiEye,
  FiLock,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi';

function DashboardRoles() {
  const { user, loading } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [viewingRole, setViewingRole] = useState(null);
  const [sortBy] = useState('name');
  const [sortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 9;
  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    permissions: []
  });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CRUD Operations
  const handleAddRole = async () => {
    if (!newRole.name || !newRole.description || newRole.permissions.length === 0) {
      setError('Please fill in all required fields and select at least one permission');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/roles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newRole.name,
          description: newRole.description,
          permissions: newRole.permissions,
          level: 1 // Default level
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create role');
      }

      if (data.success) {
        showSuccess('Role created successfully!');
        setShowAddModal(false);
        setNewRole({ name: '', description: '', permissions: [] });
        fetchRoles(); // Refresh the roles list
      } else {
        throw new Error(data.message || 'Failed to create role');
      }
    } catch (error) {
      showError(error.message || 'Failed to create role');
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!editingRole.name || !editingRole.description || editingRole.permissions.length === 0) {
      setError('Please fill in all required fields and select at least one permission');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/roles/${editingRole._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: editingRole.name,
          description: editingRole.description,
          permissions: editingRole.permissions
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update role');
      }

      if (data.success) {
        showSuccess('Role updated successfully!');
        setEditingRole(null);
        fetchRoles(); // Refresh the roles list
      } else {
        throw new Error(data.message || 'Failed to update role');
      }
    } catch (error) {
      showError(error.message || 'Failed to update role');
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role? This action cannot be undone.')) {
      return;
    }

    try {
      setError(null);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/roles/${roleId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete role');
      }

      if (data.success) {
        showSuccess('Role deleted successfully!');
        fetchRoles(); // Refresh the roles list
      } else {
        throw new Error(data.message || 'Failed to delete role');
      }
    } catch (error) {
      showError(error.message || 'Failed to delete role');
      setError(error.message);
    }
  };

  // Permission handling functions
  const handlePermissionToggle = (permissionId, isForEdit = false) => {
    if (isForEdit && editingRole) {
      // Handle both string IDs and permission objects
      const currentPermissionIds = editingRole.permissions.map(p => 
        typeof p === 'string' ? p : p._id
      );
      
      const updatedPermissions = currentPermissionIds.includes(permissionId)
        ? currentPermissionIds.filter(id => id !== permissionId)
        : [...currentPermissionIds, permissionId];
      
      setEditingRole({
        ...editingRole,
        permissions: updatedPermissions
      });
    } else {
      const updatedPermissions = newRole.permissions.includes(permissionId)
        ? newRole.permissions.filter(id => id !== permissionId)
        : [...newRole.permissions, permissionId];
      
      setNewRole({
        ...newRole,
        permissions: updatedPermissions
      });
    }
  };

  // Function declarations - moved before useEffect to avoid 'no-use-before-define' errors
  const fetchRoles = useCallback(async (page = currentPage, search = searchTerm, sort = sortBy, order = sortOrder) => {
    try {
      setDataLoading(true);
      setError(null);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Fetching roles with authentication
      const params = new URLSearchParams({
        page: page.toString(),
        limit: itemsPerPage.toString(),
        search: search || '',
        sortBy: sort || 'name',
        sortOrder: order || 'asc'
      });

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/roles?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // API response received
      if (!response.ok) {
        const errorText = await response.text();
        
        if (response.status === 401) {
          localStorage.removeItem('authToken');
          navigate('/login');
          return;
        } else if (response.status === 403) {
          throw new Error('You do not have permission to access roles data');
        } else {
          throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }
      }

      const data = await response.json();
      if (data.success) {
        setRoles(data.data || []);
        
        // Handle pagination data if available
        if (data.pagination) {
          setCurrentPage(data.pagination.currentPage);
          setTotalPages(data.pagination.totalPages);
        }
        
        // Show success message only on initial load or when there are roles
        if (page === 1 && (data.data || []).length > 0) {
          showInfo(`Loaded ${(data.data || []).length} role(s) successfully`);
        }
      } else {
        throw new Error(data.message || 'Failed to fetch roles');
      }
    } catch (error) {
      
      // Enhanced error messaging
      let errorMessage = 'Failed to load roles. ';
      if (error instanceof Error) {
        if (error.message.includes('No authentication token')) {
          errorMessage += 'Please log in again.';
        } else if (error.message.includes('permission')) {
          errorMessage += 'You do not have permission to view roles.';
        } else if (error.message.includes('HTTP error')) {
          errorMessage += 'Server error occurred. Please try again later.';
        } else {
          errorMessage += error.message;
        }
      } else {
        errorMessage += 'An unexpected error occurred.';
      }
      
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setDataLoading(false);
    }
  }, [currentPage, searchTerm, sortBy, sortOrder, itemsPerPage, navigate, showError, showInfo]);

  const fetchPermissions = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/roles/permissions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        // Backend returns permissions grouped by resource in data.data.permissions
        // We need to flatten this structure for the frontend
        if (data.data && data.data.permissions) {
          const flattenedPermissions = [];
          // Iterate through each resource group
          Object.entries(data.data.permissions).forEach(([resource, permissionList]) => {
            // Add each permission to our flattened array
            permissionList.forEach(permission => {
              flattenedPermissions.push(permission);
            });
          });
          setPermissions(flattenedPermissions);
        } else {
          setPermissions([]);
        }
      } else {
        throw new Error(data.message || 'Failed to fetch permissions');
      }
    } catch (error) {
      const errorMessage = 'Failed to load permissions. Please try again later.';
      setError(errorMessage);
      showError(errorMessage);
    }
  }, [showError]);

  // Check if user is admin
  useEffect(() => {
    if (loading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Check if user has admin access
    const hasAdminAccess = () => {
      if (!user?.role) return false;
      
      // Handle both string and object role formats
      if (typeof user.role === 'string') {
        return user.role.toLowerCase() === 'admin';
      }
      
      // Handle role object format - check for admin/super admin roles OR if user has roles management permissions
      const roleName = user.role.name?.toLowerCase();
      const isAdminRole = roleName === 'admin' || roleName === 'super admin';
      
      // Check if user has roles management permissions
      const hasRolesManagePermission = user.role.permissions?.some((permission) => 
        permission.resource === 'roles' && (permission.action === 'manage' || permission.action === 'read')
      );
      
      return isAdminRole || hasRolesManagePermission;
    };
    
    if (!hasAdminAccess()) {
      navigate('/dashboard');
      return;
    }
    
    fetchRoles();
    fetchPermissions();
  }, [user, loading, navigate, fetchRoles, fetchPermissions]);



  // Function to refresh roles data (useful when user assignments change)
  const refreshRoles = () => {
    fetchRoles(currentPage, searchTerm, sortBy, sortOrder);
  };

  // Check if user has access to roles management
  const hasRolesAccess = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format - check for admin/super admin roles OR if user has roles management permissions
    const roleName = user.role?.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    // Check if user has roles management permissions
    const hasRolesManagePermission = user.role?.permissions?.some((permission) => 
      permission.resource === 'roles' && ['read', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasRolesManagePermission;
  };

  // Permission checking functions for CRUD operations
  const canCreateRoles = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role?.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    const hasCreatePermission = user.role?.permissions?.some((permission) => 
      permission.resource === 'roles' && ['create', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasCreatePermission;
  };

  const canEditRoles = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role?.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    const hasUpdatePermission = user.role?.permissions?.some((permission) => 
      permission.resource === 'roles' && ['update', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasUpdatePermission;
  };

  const canDeleteRoles = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role?.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    const hasDeletePermission = user.role?.permissions?.some((permission) => 
      permission.resource === 'roles' && ['delete', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasDeletePermission;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  if (!hasRolesAccess()) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <FiShield className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to view role management. Please contact your administrator for access.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <FiShield className="h-8 w-8 text-blue-600" />
                    Role Management
                  </h1>
                  <p className="text-gray-600 mt-2">Manage user roles and permissions</p>
                </div>
                <div>
                  {canCreateRoles() && (
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                      Add New Role
                    </button>
                  )}
                </div>
              </div>
              
              {/* Search and filter */}
              <div className="mt-4 flex items-center">
                <div className="relative flex-grow">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchRoles(1, searchTerm)}
                    placeholder="Search roles..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <button
                  onClick={() => fetchRoles(1, searchTerm)}
                  className="ml-3 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                <p>{error}</p>
                <button 
                  onClick={refreshRoles} 
                  className="mt-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Role list */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {dataLoading ? (
                  <li className="p-10 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                    <p className="mt-2 text-gray-600">Loading roles...</p>
                  </li>
                ) : roles.length === 0 ? (
                  <li className="p-10 text-center">
                    <p className="text-gray-600">No roles found</p>
                  </li>
                ) : (
                  roles.map((role) => (
                    <li key={role._id} className="px-6 py-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900 flex items-center">
                            {role.name}
                            {!role.isActive && (
                              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800 flex items-center">
                                <FiXCircle className="mr-1" size={12} />
                                Inactive
                              </span>
                            )}
                            {role.isActive && (
                              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800 flex items-center">
                                <FiCheckCircle className="mr-1" size={12} />
                                Active
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-500">{role.description}</p>
                          <div className="mt-1 flex items-center">
                            <span className="text-xs text-gray-500 flex items-center">
                              <FiUsers className="mr-1" size={12} />
                              {role.userCount || 0} users assigned
                            </span>
                            {role.isSystemRole && (
                              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800 flex items-center">
                                <FiLock className="mr-1" size={12} />
                                System Role
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setViewingRole(role)}
                            className="p-2 text-blue-600 hover:text-blue-800 rounded-full hover:bg-blue-50"
                            title="View Role Details"
                          >
                            <FiEye size={18} />
                          </button>
                          {!role.isSystemRole && (
                            <>
                              {canEditRoles() && (
                                <button
                                  onClick={() => setEditingRole(role)}
                                  className="p-2 text-green-600 hover:text-green-800 rounded-full hover:bg-green-50"
                                  title="Edit Role"
                                >
                                  <FiEdit size={18} />
                                </button>
                              )}
                              {canDeleteRoles() && (
                                <button
                                  onClick={() => handleDeleteRole(role._id)}
                                  className="p-2 text-red-600 hover:text-red-800 rounded-full hover:bg-red-50"
                                  title="Delete Role"
                                  disabled={role.userCount > 0}
                                >
                                  <FiTrash2 size={18} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Pagination */}
            {!dataLoading && totalPages > 1 && (
              <div className="mt-4 flex justify-center">
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => fetchRoles(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => fetchRoles(page)}
                      className={`relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium ${page === currentPage ? 'bg-blue-50 text-blue-600 z-10' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => fetchRoles(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}

            {/* Add Role Modal */}
            {showAddModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiShield className="h-5 w-5 text-blue-600" />
                      Add New Role
                    </h3>
                    <button
                      onClick={() => {
                        setShowAddModal(false);
                        setNewRole({ name: '', description: '', permissions: [] });
                        setError(null);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <FiXCircle className="h-5 w-5 text-gray-500" />
                    </button>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                      {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Role Name *
                      </label>
                      <input
                        type="text"
                        value={newRole.name}
                        onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter role name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        value={newRole.description}
                        onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter role description"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Permissions * (Select at least one)
                      </label>
                      {dataLoading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                          <p className="mt-2 text-sm text-gray-600">Loading permissions...</p>
                        </div>
                      ) : (
                        <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-3">
                          {Object.keys(permissions.reduce((acc, permission) => {
                            if (!acc[permission.resource]) acc[permission.resource] = [];
                            acc[permission.resource].push(permission);
                            return acc;
                          }, {})).map((resource) => (
                            <div key={resource} className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2 capitalize">
                                {resource} Permissions
                              </h4>
                              <div className="grid grid-cols-2 gap-2">
                                {permissions
                                  .filter(p => p.resource === resource)
                                  .map((permission) => (
                                    <label key={permission._id} className="flex items-center space-x-2 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={newRole.permissions.includes(permission._id)}
                                        onChange={() => handlePermissionToggle(permission._id)}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                      />
                                      <span className="text-sm text-gray-700">
                                        {permission.name}
                                      </span>
                                    </label>
                                  ))
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setShowAddModal(false);
                        setNewRole({ name: '', description: '', permissions: [] });
                        setError(null);
                      }}
                      className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddRole}
                      disabled={isSubmitting || !newRole.name || !newRole.description || newRole.permissions.length === 0}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                      {isSubmitting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <FiPlus className="h-4 w-4" />
                      )}
                      {isSubmitting ? 'Creating...' : 'Create Role'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Edit Role Modal */}
            {editingRole && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiEdit className="h-5 w-5 text-green-600" />
                      Edit Role
                    </h3>
                    <button
                      onClick={() => {
                        setEditingRole(null);
                        setError(null);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <FiXCircle className="h-5 w-5 text-gray-500" />
                    </button>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                      {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Role Name *
                      </label>
                      <input
                        type="text"
                        value={editingRole.name}
                        onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter role name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        value={editingRole.description}
                        onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter role description"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Permissions * (Select at least one)
                      </label>
                      {dataLoading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                          <p className="mt-2 text-sm text-gray-600">Loading permissions...</p>
                        </div>
                      ) : (
                        <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-3">
                          {Object.keys(permissions.reduce((acc, permission) => {
                            if (!acc[permission.resource]) acc[permission.resource] = [];
                            acc[permission.resource].push(permission);
                            return acc;
                          }, {})).map((resource) => (
                            <div key={resource} className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2 capitalize">
                                {resource} Permissions
                              </h4>
                              <div className="grid grid-cols-2 gap-2">
                                {permissions
                                  .filter(p => p.resource === resource)
                                  .map((permission) => {
                                    // Handle both string IDs and permission objects for checking
                                    const currentPermissionIds = editingRole.permissions.map(p => 
                                      typeof p === 'string' ? p : p._id
                                    );
                                    const isChecked = currentPermissionIds.includes(permission._id);
                                    
                                    return (
                                      <label key={permission._id} className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={isChecked}
                                          onChange={() => handlePermissionToggle(permission._id, true)}
                                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <span className="text-sm text-gray-700">
                                          {permission.name}
                                        </span>
                                      </label>
                                    );
                                  })
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setEditingRole(null);
                        setError(null);
                      }}
                      className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUpdateRole}
                      disabled={isSubmitting || !editingRole.name || !editingRole.description || editingRole.permissions.length === 0}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                      {isSubmitting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <FiCheckCircle className="h-4 w-4" />
                      )}
                      {isSubmitting ? 'Updating...' : 'Update Role'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* View Role Modal */}
            {viewingRole && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiShield className="h-5 w-5 text-blue-600" />
                      {viewingRole.name}
                      {viewingRole.isSystemRole && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <FiLock className="h-3 w-3 mr-1" />
                          System Role
                        </span>
                      )}
                    </h3>
                    <button
                      onClick={() => setViewingRole(null)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <FiXCircle className="h-5 w-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                        {viewingRole.description}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <div className="flex items-center gap-2">
                        {viewingRole.isActive ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <FiCheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <FiXCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </span>
                        )}
                        <span className="text-sm text-gray-600">
                          {viewingRole.userCount || 0} users assigned
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Assigned Permissions
                      </label>
                      <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-3">
                        {viewingRole.permissions && viewingRole.permissions.length > 0 ? (
                          Object.keys(viewingRole.permissions.reduce((acc, permission) => {
                            const resource = typeof permission === 'string' ? 'Unknown' : permission.resource;
                            if (!acc[resource]) acc[resource] = [];
                            acc[resource].push(permission);
                            return acc;
                          }, {})).map((resource) => (
                            <div key={resource} className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2 capitalize">
                                {resource} Permissions
                              </h4>
                              <div className="grid grid-cols-2 gap-2">
                                {viewingRole.permissions
                                  .filter(p => (typeof p === 'string' ? 'Unknown' : p.resource) === resource)
                                  .map((permission, index) => (
                                    <div key={typeof permission === 'string' ? permission : permission._id || index} className="flex items-center space-x-2">
                                      <FiCheckCircle className="h-4 w-4 text-green-600" />
                                      <span className="text-sm text-gray-700">
                                        {typeof permission === 'string' ? permission : permission.name}
                                      </span>
                                    </div>
                                  ))
                                }
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 text-center py-4">No permissions assigned</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => setViewingRole(null)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
      </div>
    </DashboardLayout>
  );
}

export default DashboardRoles;