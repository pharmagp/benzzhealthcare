import React from 'react';
import { 
  Edit,
  Trash2,
  Eye,
  Star,
  Package,
  Building
} from 'lucide-react';

const ProductList = ({ products, onEdit, onDelete, canEdit = true, canDelete = true }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const getPrimaryImage = (images) => {
    if (!images || !Array.isArray(images) || images.length === 0) {
      return null;
    }
    const primaryImage = images.find(img => img.isPrimary);
    return primaryImage || images[0] || null;
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
        <p className="mt-1 text-sm text-gray-500">
          No products match your current search criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
          {/* Product Image */}
          <div className="relative h-48 bg-gray-100">
            {(() => {
              const primaryImage = getPrimaryImage(product.images);
              return primaryImage && primaryImage.url && primaryImage.url.trim() !== '' ? (
                <img
                  src={primaryImage.url}
                  alt={primaryImage.alt || `${product.category?.name} product`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null;
            })()}
            
            {/* Fallback placeholder */}
            <div className={`${getPrimaryImage(product.images) ? 'hidden' : ''} w-full h-full flex items-center justify-center`}>
              <Package className="h-16 w-16 text-gray-300" />
            </div>
            
            {/* Status badges */}
            <div className="absolute top-2 left-2 flex gap-1">
              {product.isFeatured && (
                <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <Star className="h-3 w-3" />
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

          {/* Product Info */}
          <div className="p-4">
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 truncate" title={product.name}>
                  {product.name}
                </h3>
                <p className="text-sm text-blue-600 font-medium truncate" title={product.category?.name}>
                  {product.category?.name}
                </p>
              </div>
              <div className="flex gap-1 ml-2">
                {canEdit && (
                  <button
                    onClick={() => onEdit(product)}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Edit product"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={() => {
                      // Delete button clicked for product
                      onDelete(product._id);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Delete product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Manufacturer */}
            <div className="flex items-center gap-1 mb-3 text-sm text-gray-500">
              <Building className="h-3 w-3" />
              <span className="truncate">{product.manufacturer}</span>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 mb-3 line-clamp-2" title={product.description}>
              {truncateText(product.description, 80)}
            </p>

            {/* Status */}
            <div className="flex justify-end mb-3">
              <div className={`px-2 py-1 rounded-full text-xs ${
                product.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {product.isActive ? 'Active' : 'Inactive'}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center text-xs text-gray-400 pt-3 border-t border-gray-100">
              <span>Created: {formatDate(product.createdAt)}</span>
              {product.updatedAt !== product.createdAt && (
                <span>Updated: {formatDate(product.updatedAt)}</span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="px-4 pb-4">
            <div className="flex gap-2">
              {canEdit && (
                <button
                  onClick={() => onEdit(product)}
                  className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </button>
              )}
              <button
                onClick={() => {
                  // You can implement a view/preview functionality here
                  // View product
                }}
                className={`${canEdit ? 'flex-1' : 'w-full'} bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1`}
              >
                <Eye className="h-4 w-4" />
                View
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;