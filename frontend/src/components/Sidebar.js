import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  // Check if user has admin access
  const isAdmin = () => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    return isAdminRole;
  };

  // Check if path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="w-64 bg-white shadow-md">
      <div className="p-4">
        <h2 className="text-xl font-semibold text-gray-800">Admin Panel</h2>
      </div>
      <nav className="mt-5">
        <ul className="space-y-2 px-4">
          <li>
            <Link
              to="/dashboard"
              className={`flex items-center p-2 rounded-lg ${isActive('/dashboard') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <span className="ml-3">Dashboard</span>
            </Link>
          </li>
          <li>
            <Link
              to="/dashboard/products"
              className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/products') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <span className="ml-3">Products</span>
            </Link>
          </li>
          <li>
            <Link
              to="/dashboard/enquiries"
              className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/enquiries') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <span className="ml-3">Enquiries</span>
            </Link>
          </li>
          {isAdmin() && (
            <>
              <li>
                <Link
                  to="/dashboard/users"
                  className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/users') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="ml-3">Users</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/roles"
                  className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/roles') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="ml-3">Roles</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/email-templates"
                  className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/email-templates') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="ml-3">Email Templates</span>
                </Link>
              </li>
            </>
          )}
          <li>
            <Link
              to="/dashboard/profile"
              className={`flex items-center p-2 rounded-lg ${isActive('/dashboard/profile') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <span className="ml-3">Profile</span>
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;