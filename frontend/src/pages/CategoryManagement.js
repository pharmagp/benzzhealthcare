import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import CategoryForm from '../components/CategoryForm';

import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiEye,
  FiEyeOff,
  FiPackage,
  FiAlertTriangle
} from 'react-icons/fi';

const CategoryManagement = () => {
  const { token, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [deleteModal, setDeleteModal] = useState({ show: false, category: null, options: null });
  const [reassignCategory, setReassignCategory] = useState('');
  const [deleteAction, setDeleteAction] = useState(''); // reassign, force, cancel

  // Permission checking functions
  const canViewCategories = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasViewPermission = user.role.permissions?.some((permission) => 
      permission.resource === 'categories' && 
      ['read', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasViewPermission;
  };

  const canCreateCategories = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasCreatePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'categories' && 
      ['create', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasCreatePermission;
  };

  const canEditCategories = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasUpdatePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'categories' && 
      ['update', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasUpdatePermission;
  };

  const canDeleteCategories = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasDeletePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'categories' && 
      ['delete', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasDeletePermission;
  };

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data);
      } else {
        throw new Error('Failed to fetch categories');
      }
    } catch (error) {
      showError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [token, showError]);

  const filterCategories = useCallback(() => {
    let filtered = categories;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(category =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(category => 
        statusFilter === 'active' ? category.isActive : !category.isActive
      );
    }

    setFilteredCategories(filtered);
  }, [categories, searchTerm, statusFilter]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    filterCategories();
  }, [categories, searchTerm, statusFilter, filterCategories]);

  // Helper function to format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };



  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleSaveCategory = (savedCategory) => {
    if (editingCategory) {
      // Update existing category
      setCategories(prev => prev.map(cat => 
        cat._id === savedCategory._id ? savedCategory : cat
      ));
    } else {
      // Add new category
      setCategories(prev => [savedCategory, ...prev]);
    }
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = async (category) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories/${category._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Category deleted successfully
        setCategories(prev => prev.filter(cat => cat._id !== category._id));
        showSuccess(data.message);
        setDeleteModal({ show: false, category: null, options: null });
      } else if (response.status === 400 && data.data) {
        // Category has products - show options
        setDeleteModal({ 
          show: true, 
          category, 
          options: data.data 
        });
      } else {
        throw new Error(data.message || 'Failed to delete category');
      }
    } catch (error) {
      showError(error.message || 'Failed to delete category');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.category) return;
    
    try {
      const requestBody = {};
      
      if (deleteAction === 'reassign' && reassignCategory) {
        requestBody.reassignTo = reassignCategory;
      } else if (deleteAction === 'force') {
        requestBody.forceDelete = true;
      } else {
        showError('Please select an action');
        return;
      }
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories/${deleteModal.category._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setCategories(prev => prev.filter(cat => cat._id !== deleteModal.category._id));
        showSuccess(data.message);
        setDeleteModal({ show: false, category: null, options: null });
        setReassignCategory('');
        setDeleteAction('');
        
        // Refresh categories to update product counts
        fetchCategories();
      } else {
        throw new Error(data.message || 'Failed to delete category');
      }
    } catch (error) {
      showError(error.message || 'Failed to delete category');
    }
  };

  const toggleCategoryStatus = async (category) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories/${category._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...category,
          isActive: !category.isActive
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setCategories(prev => prev.map(cat => 
          cat._id === category._id ? data.data : cat
        ));
        showSuccess(`Category ${!category.isActive ? 'activated' : 'deactivated'} successfully`);
      } else {
        throw new Error('Failed to update category status');
      }
    } catch (error) {
      showError('Failed to update category status');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Access control - prevent unauthorized users from viewing the page
  if (!canViewCategories()) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <FiPackage className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to view category management.
            </p>
            <p className="text-sm text-gray-500">
              Contact your administrator to request access to categories.
            </p>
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
            <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
            <p className="text-gray-600 mt-1">
              Manage product categories and their relationships
            </p>
          </div>
          {canCreateCategories() && (
            <button
              onClick={handleAddCategory}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <FiPlus className="h-4 w-4 mr-2" />
              Add Category
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            {/* Status Filter */}
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Categories List - Desktop */}
        <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-12">
              <FiPackage className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {categories.length === 0 ? 'No categories yet' : 'No categories match your filters'}
              </h3>
              <p className="text-gray-600 mb-4">
                {categories.length === 0 
                  ? 'Create your first category to organize your products'
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
              {categories.length === 0 && (
                <button
                  onClick={handleAddCategory}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Your First Category
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Description</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Products</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCategories.map((category) => (
                    <tr key={category._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">{category.name}</div>
                        <div className="text-sm text-gray-500">{category.slug}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-gray-600 max-w-xs truncate">
                          {category.description || 'No description'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <FiPackage className="h-3 w-3 mr-1" />
                          {category.productCount || 0}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => toggleCategoryStatus(category)}
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            category.isActive
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          } transition-colors`}
                        >
                          {category.isActive ? (
                            <><FiEye className="h-3 w-3 mr-1" />Active</>
                          ) : (
                            <><FiEyeOff className="h-3 w-3 mr-1" />Inactive</>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center space-x-2">
                          {canEditCategories() && (
                            <button
                              onClick={() => handleEditCategory(category)}
                              className="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
                              title="Edit category"
                            >
                              <FiEdit2 className="h-4 w-4" />
                            </button>
                          )}
                          {canDeleteCategories() && (
                            <button
                              onClick={() => handleDeleteCategory(category)}
                              className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
                              title="Delete category"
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

        {/* Categories List - Mobile/Tablet Card View */}
        <div className="lg:hidden space-y-4">
          {filteredCategories.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12">
              <FiPackage className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {categories.length === 0 ? 'No categories yet' : 'No categories match your filters'}
              </h3>
              <p className="text-gray-600 mb-4">
                {categories.length === 0 
                  ? 'Create your first category to organize your products'
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
              {categories.length === 0 && (
                <button
                  onClick={handleAddCategory}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Your First Category
                </button>
              )}
            </div>
          ) : (
            filteredCategories.map((category) => (
              <div key={category._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{category.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{category.description}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-gray-500">Products</span>
                    <p className="font-medium text-gray-900">{category.productCount || 0}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Created</span>
                    <p className="font-medium text-gray-900">{formatDate(category.createdAt)}</p>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2">
                  {canEditCategories() && (
                    <button
                      onClick={() => handleEditCategory(category)}
                      className="flex items-center px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <FiEdit2 className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                  )}
                  {canDeleteCategories() && (
                    <button
                      onClick={() => handleDeleteCategory(category)}
                      className="flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <FiTrash2 className="h-4 w-4 mr-1" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Category Form Modal */}
        {showForm && (
          <CategoryForm
            category={editingCategory}
            onSave={handleSaveCategory}
            onCancel={() => {
              setShowForm(false);
              setEditingCategory(null);
            }}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deleteModal.show && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full mx-2 sm:mx-4">
              <div className="p-4 sm:p-6">
                <div className="flex items-center mb-4">
                  <FiAlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600 mr-3" />
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Delete Category
                  </h3>
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-600 mb-4">
                    Category "{deleteModal.category?.name}" has {deleteModal.options?.productCount} product(s). 
                    What would you like to do?
                  </p>
                  
                  <div className="space-y-3">
                    {/* Reassign Option */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="radio"
                        name="deleteAction"
                        value="reassign"
                        checked={deleteAction === 'reassign'}
                        onChange={(e) => setDeleteAction(e.target.value)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Reassign products</div>
                        <div className="text-sm text-gray-600 mb-2">
                          Move all products to another category
                        </div>
                        {deleteAction === 'reassign' && (
                          <select
                            value={reassignCategory}
                            onChange={(e) => setReassignCategory(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          >
                            <option value="">Select target category</option>
                            {deleteModal.options?.availableCategories?.map(cat => (
                              <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </label>
                    
                    {/* Force Delete Option */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="radio"
                        name="deleteAction"
                        value="force"
                        checked={deleteAction === 'force'}
                        onChange={(e) => setDeleteAction(e.target.value)}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-medium text-gray-900">Deactivate products</div>
                        <div className="text-sm text-gray-600">
                          Remove category and deactivate all products
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={() => {
                      setDeleteModal({ show: false, category: null, options: null });
                      setReassignCategory('');
                      setDeleteAction('');
                    }}
                    className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    disabled={!deleteAction || (deleteAction === 'reassign' && !reassignCategory)}
                    className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Delete Category
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CategoryManagement;