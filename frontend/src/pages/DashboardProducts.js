import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import ProductForm from '../components/ProductForm';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { 
  FiPlus,
  FiPackage,
  FiSearch,
  FiFilter,
  FiEdit,
  FiTrash2
} from 'react-icons/fi';

const DashboardProducts = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, productId: null, isLoading: false });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts();
      fetchCategories();
    }
  }, [isAuthenticated]);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError('');
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        const productsData = result.data || [];
        setProducts(Array.isArray(productsData) ? productsData : []);
      } else {
        setError('Failed to fetch products');
        setProducts([]);
      }
    } catch (error) {
      // Error handled silently
      setError('Error fetching products');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories?active=true`);
      if (response.ok) {
        const result = await response.json();
        const categoriesData = result.data || [];
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      }
    } catch (error) {
      // Error handled silently
      setCategories([]);
    }
  };

  const handleDeleteProduct = async (productId) => {
    setDeleteConfirm({ isOpen: true, productId, isLoading: false });
  };

  const confirmDelete = async () => {
    const productId = deleteConfirm.productId;
    setDeleteConfirm({ ...deleteConfirm, isLoading: true });
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        navigate('/login');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        fetchProducts();
        setError('');
        toast.success('Product deleted successfully!');
        setDeleteConfirm({ isOpen: false, productId: null, isLoading: false });
      } else {
        const errorData = await response.json();
        const errorMessage = `Failed to delete product: ${errorData.message || 'Unknown error'}`;
        setError(errorMessage);
        toast.error(errorMessage);
        setDeleteConfirm({ ...deleteConfirm, isLoading: false });
        
        if (response.status === 401) {
          setError('Authentication failed. Please log in again.');
          navigate('/login');
        } else if (response.status === 403) {
          setError('You do not have permission to delete products.');
        }
      }
    } catch (error) {
      // Error handled silently
      const errorMessage = `Error deleting product: ${error.message || 'Network error'}`;
      setError(errorMessage);
      toast.error(errorMessage);
      setDeleteConfirm({ ...deleteConfirm, isLoading: false });
    }
  };

  // Permission checking functions
  const hasProductsAccess = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasProductsPermission = user.role.permissions?.some((permission) => 
      permission.resource === 'products' && 
      ['read', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasProductsPermission;
  };

  const canEditProducts = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasUpdatePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'products' && 
      ['update', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasUpdatePermission;
  };

  const canDeleteProducts = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasDeletePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'products' && 
      ['delete', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasDeletePermission;
  };

  const canCreateProducts = () => {
    if (!user?.role) return false;
    
    if (typeof user.role === 'string') {
      return ['admin', 'manager', 'super admin'].includes(user.role.toLowerCase());
    }
    
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'manager', 'super admin'].includes(roleName || '');
    
    const hasCreatePermission = user.role.permissions?.some((permission) => 
      permission.resource === 'products' && 
      ['create', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasCreatePermission;
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (product.category?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (product.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (product.manufacturer?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category?._id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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

  // Check if user has access to products
  if (!hasProductsAccess()) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <FiPackage className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to view products. Please contact your administrator for access.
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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
              <p className="text-gray-600 mt-2">Manage your product catalog</p>
            </div>
            {canCreateProducts() && (
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setShowForm(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <FiPlus className="h-5 w-5" />
                Add Product
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5 z-10 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
                />
              </div>
            </div>
            <div className="sm:w-64">
              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5 z-10 pointer-events-none" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white text-gray-900"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Products List - Desktop */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12">
            <FiPackage className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || selectedCategory ? 'Try adjusting your search or filter criteria.' : 'Get started by adding your first product.'}
            </p>
            {!searchTerm && !selectedCategory && canCreateProducts() && (
              <div className="mt-6">
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setShowForm(true);
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                  Add Product
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Manufacturer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {product.images && product.images.length > 0 ? (
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={product.images.find(img => img.isPrimary)?.url || product.images[0]?.url}
                              alt={product.name}
                              onError={(e) => {
                                e.target.src = '/placeholder-product.jpg';
                              }}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                              <FiPackage className="h-5 w-5 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-500">
                            {product.description?.substring(0, 50)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.category?.name || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.manufacturer || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          product.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.isFeatured && (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {canEditProducts() && (
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setShowForm(true);
                            }}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="Edit product"
                          >
                            <FiEdit className="h-4 w-4" />
                          </button>
                        )}
                        {canDeleteProducts() && (
                          <button
                            onClick={() => handleDeleteProduct(product._id)}
                            className="text-red-600 hover:text-red-900 p-1"
                            title="Delete product"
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
        </div>
        )}

        {/* Products List - Mobile/Tablet Card View */}
        {!isLoading && (
          <div className="lg:hidden space-y-4">
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12">
                <FiPackage className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || selectedCategory ? 'Try adjusting your search or filter criteria.' : 'Get started by adding your first product.'}
                </p>
                {!searchTerm && !selectedCategory && canCreateProducts() && (
                  <div className="mt-6">
                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setShowForm(true);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto transition-colors"
                    >
                      <FiPlus className="h-5 w-5" />
                      Add Your First Product
                    </button>
                  </div>
                )}
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="flex items-start space-x-4 mb-4">
                    <div className="flex-shrink-0">
                      {product.images && product.images.length > 0 ? (
                        <img
                          className="h-16 w-16 rounded-lg object-cover"
                          src={product.images.find(img => img.isPrimary)?.url || product.images[0]?.url}
                          alt={product.name}
                          onError={(e) => {
                            e.target.src = '/placeholder-product.jpg';
                          }}
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                          <FiPackage className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                        {product.description || 'No description available'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          product.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.isFeatured && (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="text-sm text-gray-500">Category</span>
                      <p className="font-medium text-gray-900">{product.category?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Manufacturer</span>
                      <p className="font-medium text-gray-900">{product.manufacturer || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    {canEditProducts() && (
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setShowForm(true);
                        }}
                        className="flex items-center px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <FiEdit className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                    )}
                    {canDeleteProducts() && (
                      <button
                        onClick={() => handleDeleteProduct(product._id)}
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
        )}



        {/* Product Form Modal */}
        {showForm && (
          <ProductForm
            product={editingProduct}
            onSave={() => {
              setShowForm(false);
              setEditingProduct(null);
              fetchProducts(); // Refresh the products list
            }}
            onCancel={() => {
              setShowForm(false);
              setEditingProduct(null);
            }}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmationDialog
           isOpen={deleteConfirm.isOpen}
           title="Delete Product"
           message="Are you sure you want to delete this product? This action cannot be undone."
           confirmText="Delete"
           cancelText="Cancel"
           onConfirm={confirmDelete}
           onClose={() => setDeleteConfirm({ isOpen: false, productId: null, isLoading: false })}
           isLoading={deleteConfirm.isLoading}
           type="danger"
         />
      </div>
    </DashboardLayout>
  );
};

export default DashboardProducts;