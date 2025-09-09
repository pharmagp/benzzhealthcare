import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Navbar from '../components/Navbar';
import {
  faBox,
  faStar,
  faSearch,
  faThLarge,
  faList,
  faEye,
  faBuilding,
  faChevronDown,
  faTimes
} from '@fortawesome/free-solid-svg-icons';


const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
        sortBy,
        sortOrder
      });
      
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/products?${params}`);
      
      if (response.ok) {
        const result = await response.json();
        setProducts(result.data || []);
        setTotalPages(result.pagination?.totalPages || 1);
        setTotalProducts(result.pagination?.total || 0);
      } else {
        setError('Failed to load products');
      }
    } catch (error) {
      setError('Error loading products');
    } finally {
      setLoading(false);
    }
  }, [currentPage, sortBy, sortOrder, searchTerm, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/categories`);
      if (response.ok) {
        const result = await response.json();
        setCategories(result.data || []);
      }
    } catch (error) {
      // Error handled silently
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts]);

  const getPrimaryImage = (images) => {
    if (!images || !Array.isArray(images) || images.length === 0) {
      return null;
    }
    return images.find(img => img.isPrimary) || images[0];
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchProducts();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  const ProductCard = ({ product }) => {
    const primaryImage = getPrimaryImage(product.images);
    
    return (
      <Link
        to={`/products/${product._id}`}
        className="group block w-full"
      >
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform group-hover:-translate-y-1 w-full">
          {/* Product Image */}
          <div className="relative h-40 sm:h-44 md:h-48 bg-gray-100 overflow-hidden">
            {primaryImage ? (
              <>
                <img
                  src={primaryImage.url}
                  alt={primaryImage.alt || product.name}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const placeholder = e.target.parentElement?.querySelector('.image-placeholder');
                    if (placeholder) {
                      placeholder.classList.remove('hidden');
                    }
                  }}
                />
                <div className="image-placeholder hidden absolute inset-0 w-full h-full flex items-center justify-center bg-gray-50">
                  <FontAwesomeIcon icon={faBox} className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-gray-300" />
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-50">
                <FontAwesomeIcon icon={faBox} className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-gray-300" />
              </div>
            )}
            
            {/* Status badges */}
            <div className="absolute top-1.5 sm:top-2 left-1.5 sm:left-2 flex gap-1">
              {product.isFeatured && (
                <span className="bg-yellow-100 text-yellow-800 text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex items-center gap-1">
                  <FontAwesomeIcon icon={faStar} className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  <span className="hidden sm:inline">Featured</span>
                </span>
              )}
              {!product.isActive && (
                <span className="bg-red-100 text-red-800 text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">
                  Inactive
                </span>
              )}
            </div>

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center pointer-events-none group-hover:pointer-events-auto">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="bg-white rounded-full p-1.5 sm:p-2 shadow-lg">
                  <FontAwesomeIcon icon={faEye} className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="p-3 sm:p-4">
            <div className="mb-2">
              <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2">
                {product.name}
              </h3>
              <p className="text-xs sm:text-sm text-blue-600 font-medium">
                {product.category?.name}
              </p>
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">
              <FontAwesomeIcon icon={faBuilding} className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
              <span className="truncate">{product.manufacturer}</span>
            </div>
            
            <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 sm:line-clamp-3">
              {product.description}
            </p>
          </div>
        </div>
      </Link>
    );
  };

  const ProductListItem = ({ product }) => {
    const primaryImage = getPrimaryImage(product.images);
    
    return (
      <Link
        to={`/products/${product._id}`}
        className="group block w-full"
      >
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 p-3 sm:p-4 w-full">
          <div className="flex gap-3 sm:gap-4">
            {/* Product Image */}
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
              {primaryImage ? (
                <>
                  <img
                    src={primaryImage.url}
                    alt={primaryImage.alt || product.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const placeholder = e.target.parentElement?.querySelector('.image-placeholder');
                      if (placeholder) {
                        placeholder.classList.remove('hidden');
                      }
                    }}
                  />
                  <div className="image-placeholder hidden absolute inset-0 w-full h-full flex items-center justify-center bg-gray-50">
                    <FontAwesomeIcon icon={faBox} className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-gray-300" />
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-50">
                  <FontAwesomeIcon icon={faBox} className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-gray-300" />
                </div>
              )}
              
              {/* Status badges */}
              <div className="absolute top-0.5 sm:top-1 left-0.5 sm:left-1 flex gap-1">
                {product.isFeatured && (
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-1 py-0.5 rounded-full flex items-center gap-1">
                    <FontAwesomeIcon icon={faStar} className="h-2 w-2" />
                  </span>
                )}
                {!product.isActive && (
                  <span className="bg-red-100 text-red-800 text-xs px-1 py-0.5 rounded-full">
                    •
                  </span>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="mb-1.5 sm:mb-2">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-1 sm:line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-xs sm:text-sm text-blue-600 font-medium truncate">
                  {product.category?.name}
                </p>
              </div>
              
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 mb-1.5 sm:mb-2">
                <FontAwesomeIcon icon={faBuilding} className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="truncate">{product.manufacturer}</span>
              </div>
              
              <p className="text-xs sm:text-sm text-gray-600 line-clamp-1 sm:line-clamp-2">
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-x-hidden w-full">
      <Navbar />
      {/* Header */}
      <div className="bg-white border-b pt-16 w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 md:py-8">
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">Our Products</h1>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-2">
              Explore our comprehensive range of healthcare solutions designed to meet your medical needs.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-gray-50 w-full min-h-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 md:py-8 w-full">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4 md:p-6 mb-6 md:mb-8 w-full overflow-x-hidden">
          <div className="flex flex-col space-y-3 sm:space-y-4 lg:flex-row lg:space-y-0 lg:gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 w-full">
              <div className="relative">
                <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4 sm:h-5 sm:w-5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 transition-colors"
                />
              </div>
            </form>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 lg:gap-3">
              {/* Category Filter */}
              <div className="relative flex-1 sm:flex-none sm:min-w-[160px]">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 pr-8 sm:pr-9 text-sm sm:text-base text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 transition-colors"
                >
                  <option value="" className="text-gray-700">All Categories</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id} className="text-gray-800">
                      {category.name}
                    </option>
                  ))}
                </select>
                <FontAwesomeIcon icon={faChevronDown} className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-3 w-3 sm:h-4 sm:w-4 pointer-events-none" />
              </div>
              
              {/* Sort */}
              <div className="relative flex-1 sm:flex-none sm:min-w-[140px]">
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  className="appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 pr-8 sm:pr-9 text-sm sm:text-base text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 transition-colors"
                >
                  <option value="createdAt-desc" className="text-gray-800">Newest First</option>
                  <option value="createdAt-asc" className="text-gray-800">Oldest First</option>
                  <option value="name-asc" className="text-gray-800">Name A-Z</option>
                  <option value="name-desc" className="text-gray-800">Name Z-A</option>
                </select>
                <FontAwesomeIcon icon={faChevronDown} className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-3 w-3 sm:h-4 sm:w-4 pointer-events-none" />
              </div>
              
              {/* View Mode Toggle */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden self-start">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 sm:p-2.5 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'} transition-colors`}
                >
                  <FontAwesomeIcon icon={faThLarge} className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 sm:p-2.5 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'} transition-colors`}
                >
                  <FontAwesomeIcon icon={faList} className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>
            </div>
            
            {/* Clear Filters */}
            {(searchTerm || selectedCategory) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <FontAwesomeIcon icon={faTimes} className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-700 font-medium">
            Showing {products.length} of {totalProducts} products
            {selectedCategory && (
              <span className="ml-2 text-blue-600 font-semibold">
                in {categories.find(c => c._id === selectedCategory)?.name}
              </span>
            )}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <FontAwesomeIcon icon={faBox} className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to load products</h3>
            <p className="text-gray-600">{error}</p>
          </div>
        )}

        {/* Products Grid/List */}
        {!loading && !error && (
          <>
            {products.length === 0 ? (
              <div className="text-center py-12">
                <FontAwesomeIcon icon={faBox} className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600">
                  {searchTerm || selectedCategory
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No products are currently available.'}
                </p>
              </div>
            ) : (
              <>
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6 w-full overflow-hidden">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4 w-full overflow-hidden">
                    {products.map((product) => (
                      <ProductListItem key={product._id} product={product} />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-3 mt-8 sm:mt-10 md:mt-12 w-full overflow-x-auto">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      Previous
                    </button>
                    
                    <div className="flex gap-1 sm:gap-2 overflow-x-auto max-w-full px-2 sm:px-0">
                      {[...Array(totalPages)].map((_, index) => {
                        const page = index + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`flex-shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 text-sm sm:text-base rounded-lg transition-colors ${
                              currentPage === page
                                ? 'bg-blue-600 text-white'
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );
};

export default Products;