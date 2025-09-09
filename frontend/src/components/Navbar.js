import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  const getNavLinkClasses = (path, isMobile = false) => {
    const baseClasses = isMobile
      ? "block px-3 py-2 text-base font-medium transition-all duration-200 relative"
      : "px-3 py-2 text-sm font-medium transition-all duration-200 relative";
    
    const activeClasses = "text-blue-600 font-semibold border-b-2 border-blue-600";
    const inactiveClasses = "text-gray-600 hover:text-blue-600 hover:font-medium";
    
    return `${baseClasses} ${isActivePath(path) ? activeClasses : inactiveClasses}`;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/95 border-b border-gray-200 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src="/logo.jpg" 
                alt="Benzz Healthcare Logo" 
                width={40} 
                height={40}
                className="drop-shadow-sm"
              />
              <span className="text-gray-800 font-bold text-xl hidden sm:block">
                BENZZ HEALTHCARE 
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link
                to="/about"
                className={getNavLinkClasses('/about')}
              >
                About
              </Link>
              <Link
                to="/accreditation"
                className={getNavLinkClasses('/accreditation')}
              >
                Accreditation
              </Link>
              <Link
                to="/products"
                className={getNavLinkClasses('/products')}
              >
                Products
              </Link>
            </div>
          </div>

          {/* Authentication Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-gray-600 text-sm font-medium">
                  Welcome, {user?.firstName} {user?.lastName}
                </span>
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  <i className="fas fa-th-large text-sm"></i>
                  <span>Dashboard</span>
                </Link>
                <button 
                  onClick={logout}
                  className="flex items-center space-x-2 text-gray-600 hover:text-red-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  <i className="fas fa-sign-out-alt text-sm"></i>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  <i className="fas fa-sign-in-alt text-sm"></i>
                  <span>Login</span>
                </Link>
                <Link
                  to="/contact"
                  className="flex items-center space-x-2 bg-gradient-to-r from-[#0066FF] to-[#FF6600] text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-[#0052CC] hover:to-[#E55A00] transition-all duration-200 shadow-lg"
                >
                  <i className="fas fa-user text-sm"></i>
                  <span>Contact</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-800 hover:text-blue-600 p-2 rounded-md transition-colors duration-200 bg-gray-100 hover:bg-blue-50"
            >
              {isMenuOpen ? <i className="fas fa-times text-xl"></i> : <i className="fas fa-bars text-xl"></i>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMenuOpen && (
        <div className="md:hidden backdrop-blur-md bg-white/95 border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link
              to="/about"
              className={getNavLinkClasses('/about', true)}
              onClick={() => setIsMenuOpen(false)}
            >
              About
            </Link>
            <Link
              to="/accreditation"
                  className={getNavLinkClasses('/accreditation', true)}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Accreditation
            </Link>
            <Link
              to="/products"
              className={getNavLinkClasses('/products', true)}
              onClick={() => setIsMenuOpen(false)}
            >
              Products
            </Link>

            <div className="pt-4 pb-3 border-t border-gray-200">
              {isAuthenticated ? (
                <div className="flex flex-col space-y-3">
                  <span className="text-gray-600 text-base font-medium px-3">
                    Welcome, {user?.firstName} {user?.lastName}
                  </span>
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-base font-medium transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-th-large text-sm"></i>
                    <span>Dashboard</span>
                  </Link>
                  <button 
                    onClick={() => {
                      logout();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 text-gray-600 hover:text-red-500 px-3 py-2 rounded-md text-base font-medium transition-colors duration-200"
                  >
                    <i className="fas fa-sign-out-alt text-sm"></i>
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3">
                  <Link
                    to="/login"
                    className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-base font-medium transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-sign-in-alt text-sm"></i>
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/contact"
                    className="flex items-center space-x-2 bg-gradient-to-r from-[#0066FF] to-[#FF6600] text-white px-4 py-2 rounded-lg text-base font-medium hover:from-[#0052CC] hover:to-[#E55A00] transition-all duration-200 shadow-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-user text-sm"></i>
                    <span>Contact</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;