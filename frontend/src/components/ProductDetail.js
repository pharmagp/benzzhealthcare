import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faStar,
  faShare,
  faBuilding,
  faCheck,
  faEnvelope,
  faBox,
  faEye,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar';
import Footer from './Footer';

const ProductDetail = () => {
  const { id } = useParams();
  
  // State management
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showEnquireModal, setShowEnquireModal] = useState(false);
  const [enquireForm, setEnquireForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    urgency: 'medium',
    message: ''
  });
  const [enquireLoading, setEnquireLoading] = useState(false);
  const [enquireError, setEnquireError] = useState(null);
  const [enquireSubmitted, setEnquireSubmitted] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/products/${id}`);
        setProduct(response.data.data);
        
        // Fetch similar products
        if (response.data.category && response.data.category._id) {
          fetchSimilarProducts(response.data.category._id, response.data._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  // Fetch similar products
  const fetchSimilarProducts = async (categoryId, productId) => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/products`, {
        params: {
          category: categoryId,
          limit: 4,
          exclude: productId
        }
      });
      setSimilarProducts(response.data.data || []);
    } catch (err) {
      // Error fetching similar products - silently fail
    }
  };

  // Handle enquiry form submission
  const handleEnquireSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setEnquireLoading(true);
      setEnquireError(null);
      
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/enquiries`, {
        ...enquireForm,
        productId: product._id,
        productName: product.name
      });
      
      setEnquireSubmitted(true);
      
      // Reset form after successful submission
      setEnquireForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        subject: '',
        urgency: 'medium',
        message: ''
      });
    } catch (err) {
      setEnquireError(err.response?.data?.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setEnquireLoading(false);
    }
  };

  // Image navigation
  const nextImage = () => {
    if (product && product.images && product.images.length > 0) {
      setSelectedImageIndex((prevIndex) => 
        prevIndex === product.images.length - 1 ? 0 : prevIndex + 1
      );
    }
  };

  const prevImage = () => {
    if (product && product.images && product.images.length > 0) {
      setSelectedImageIndex((prevIndex) => 
        prevIndex === 0 ? product.images.length - 1 : prevIndex - 1
      );
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-100 text-red-500 mb-6">
              <FontAwesomeIcon icon={faBox} className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Product not found</h3>
            <p className="mt-1 text-md text-gray-500">{error || 'The product you are looking for does not exist.'}</p>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="mr-2" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const primaryImage = (product.images && Array.isArray(product.images) && product.images.length > 0) 
    ? (product.images.find(img => img.isPrimary) || product.images[0]) 
    : null;
  const currentImage = (product.images && Array.isArray(product.images) && product.images.length > 0) 
    ? (product.images[selectedImageIndex] || primaryImage) 
    : null;



  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <Link to="/" className="text-blue-600 hover:text-blue-800">Home</Link>
            <span className="text-gray-400">/</span>
            <Link to="/products" className="text-blue-600 hover:text-blue-800">Products</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{product.category?.name}</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium truncate">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Gallery */}
            <div className="p-6">
              {/* Main Image */}
              <div className="relative w-full h-64 sm:h-80 lg:h-96 bg-gray-100 rounded-lg overflow-hidden mb-4">
                {currentImage ? (
                  <img
                    src={currentImage.url}
                    alt={currentImage.alt || product.name}
                    className="object-contain w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FontAwesomeIcon icon={faBox} className="h-24 w-24 text-gray-300" />
                  </div>
                )}
                
                {/* Navigation arrows */}
                {product.images && Array.isArray(product.images) && product.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                    >
                      <FontAwesomeIcon icon={faChevronLeft} className="h-5 w-5 text-gray-600" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                    >
                      <FontAwesomeIcon icon={faChevronRight} className="h-5 w-5 text-gray-600" />
                    </button>
                  </>
                )}
                
                {/* Status badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {product.isFeatured && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <FontAwesomeIcon icon={faStar} className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                  {!product.isActive && (
                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                      Inactive
                    </span>
                  )}
                </div>
              </div>
              
              {/* Thumbnail Images */}
              {product.images && Array.isArray(product.images) && product.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImageIndex === index
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.alt || `${product.name} ${index + 1}`}
                        className="object-contain w-full h-full bg-white"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Information */}
            <div className="p-6">
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-2">
                  <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>
                  <div className="flex gap-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                      <FontAwesomeIcon icon={faShare} className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
                    {product.category?.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <FontAwesomeIcon icon={faBuilding} className="h-4 w-4" />
                    <span>{product.manufacturer}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Product Description</h3>
                <p className="text-gray-600 leading-relaxed">{product.description}</p>
              </div>

              {/* Key Features */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-gray-600">
                    <FontAwesomeIcon icon={faCheck} className="h-4 w-4 text-green-500" />
                    High-quality medical grade materials
                  </li>
                  <li className="flex items-center gap-2 text-gray-600">
                    <FontAwesomeIcon icon={faCheck} className="h-4 w-4 text-green-500" />
                    FDA approved and certified
                  </li>
                  <li className="flex items-center gap-2 text-gray-600">
                    <FontAwesomeIcon icon={faCheck} className="h-4 w-4 text-green-500" />
                    Professional healthcare standard
                  </li>
                  <li className="flex items-center gap-2 text-gray-600">
                    <FontAwesomeIcon icon={faCheck} className="h-4 w-4 text-green-500" />
                    Reliable and durable construction
                  </li>
                </ul>
              </div>

              {/* Product Info */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Category:</span>
                    <span className="ml-2 font-medium text-gray-900">{product.category?.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Manufacturer:</span>
                    <span className="ml-2 font-medium text-gray-900">{product.manufacturer}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <span className={`ml-2 font-medium ${
                      product.isActive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {product.isActive ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8">
                <button
                  onClick={() => setShowEnquireModal(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="h-5 w-5" />
                  Enquire Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquire Modal */}
      {showEnquireModal && (
        <div className="fixed inset-0 bg-gradient-to-br from-blue-500/30 to-orange-500/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto border border-gray-200 shadow-xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Product Enquiry</h2>
                <button
                  onClick={() => setShowEnquireModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              
              {enquireSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FontAwesomeIcon icon={faCheck} className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Enquiry Submitted!</h3>
                  <p className="text-gray-600">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleEnquireSubmit} className="space-y-4">
                  {enquireError && (
                    <div className="bg-red-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-lg font-medium">
                      {enquireError}
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">Product</label>
                    <input
                      type="text"
                      value={product.name}
                      disabled
                      className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg bg-orange-100 text-gray-700 font-medium"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={enquireForm.name}
                        onChange={(e) => setEnquireForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                        placeholder="Enter your full name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={enquireForm.email}
                        onChange={(e) => setEnquireForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={enquireForm.phone}
                        onChange={(e) => setEnquireForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-1">Company</label>
                      <input
                        type="text"
                        value={enquireForm.company}
                        onChange={(e) => setEnquireForm(prev => ({ ...prev, company: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                        placeholder="Your company name"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">Subject *</label>
                    <input
                      type="text"
                      required
                      value={enquireForm.subject}
                      onChange={(e) => setEnquireForm(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                      placeholder="Brief subject of your enquiry"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">Urgency</label>
                    <select
                      value={enquireForm.urgency}
                      onChange={(e) => setEnquireForm(prev => ({ ...prev, urgency: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">Message</label>
                    <textarea
                      rows={4}
                      value={enquireForm.message}
                      onChange={(e) => setEnquireForm(prev => ({ ...prev, message: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                      placeholder="Tell us about your requirements..."
                    />
                  </div>
                  
                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowEnquireModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      disabled={enquireLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={enquireLoading}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 disabled:from-blue-400 disabled:to-orange-400 text-white px-4 py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 font-medium"
                    >
                      {enquireLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Sending...
                        </>
                      ) : (
                        'Send Enquiry'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Similar Products Section */}
      {similarProducts.length > 0 && (
        <div className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">You May Also Like</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Discover more products from the {product?.category?.name} category
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {similarProducts.map((similarProduct) => {
                const primaryImage = (similarProduct.images && Array.isArray(similarProduct.images) && similarProduct.images.length > 0) 
                  ? (similarProduct.images.find(img => img.isPrimary) || similarProduct.images[0]) 
                  : null;
                
                return (
                  <Link
                    key={similarProduct._id}
                    to={`/products/${similarProduct._id}`}
                    className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden border border-gray-200"
                  >
                    {/* Product Image */}
                    <div className="relative aspect-square overflow-hidden">
                      {primaryImage ? (
                        <img
                          src={primaryImage.url}
                          alt={primaryImage.alt || similarProduct.name}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <FontAwesomeIcon icon={faBox} className="h-16 w-16 text-gray-300" />
                        </div>
                      )}
                      
                      {/* Status badges */}
                      <div className="absolute top-2 left-2 flex gap-1">
                        {similarProduct.isFeatured && (
                          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                            <FontAwesomeIcon icon={faStar} className="h-3 w-3" />
                            Featured
                          </span>
                        )}
                      </div>
                      
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-white rounded-full p-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                          <FontAwesomeIcon icon={faEye} className="h-5 w-5 text-gray-600" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {similarProduct.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {similarProduct.manufacturer}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-600">
                          View Details
                        </span>
                        <div className="text-xs text-gray-400">
                          {similarProduct.category?.name}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            
            {/* View All Products Link */}
            <div className="text-center mt-12">
              <Link
                to={`/products?category=${product?.category?._id}`}
                className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                View All {product?.category?.name} Products
              </Link>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetail;