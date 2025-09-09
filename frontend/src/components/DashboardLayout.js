import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

// Import icons (using react-icons as an alternative to lucide-react)
import { 
  FiMenu, 
  FiX, 
  FiLogOut, 
  FiHome,
  FiUsers, 
  FiShield, 
  FiUser,
  FiLayout,
  FiChevronLeft,
  FiChevronRight,
  FiPackage,
  FiMail,
  FiFileText,
  FiTag
} from 'react-icons/fi';

// Define sidebar items
const sidebarItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: FiLayout,
    description: 'Dashboard overview'
  },
  {
    name: 'Profile',
    href: '/dashboard/profile',
    icon: FiUser,
    description: 'Your account settings'
  },
  {
    name: 'Products',
    href: '/dashboard/products',
    icon: FiPackage,
    description: 'Manage product catalog'
  },
  {
    name: 'Categories',
    href: '/dashboard/categories',
    icon: FiTag,
    description: 'Manage product categories'
  },
  {
    name: 'Enquiries',
    href: '/dashboard/enquiries',
    icon: FiMail,
    description: 'Manage customer enquiries'
  },
  {
    name: 'Email Templates',
    href: '/dashboard/email-templates',
    icon: FiFileText,
    description: 'Manage email templates'
  },
  {
    name: 'User Management',
    href: '/dashboard/users',
    icon: FiUsers,
    description: 'Manage user accounts'
  },
  {
    name: 'Role Management',
    href: '/dashboard/roles',
    icon: FiShield,
    description: 'Manage roles and permissions'
  }
];

const DashboardLayout = ({ children }) => {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false); // Default to false for mobile-first
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Permission checking functions for each resource
  const hasPermissionForResource = useCallback((resource) => {
    if (!user?.role) return false;
    
    // Handle both string and object role formats
    if (typeof user.role === 'string') {
      // For string roles, admin and super admin have access to everything
      return ['admin', 'super admin'].includes(user.role.toLowerCase());
    }
    
    // Handle role object format
    const roleName = user.role.name?.toLowerCase();
    const isAdminRole = ['admin', 'super admin'].includes(roleName || '');
    
    // Check if user has read or manage permissions for the resource
    const hasResourcePermission = user.role.permissions?.some((permission) => 
      permission.resource === resource && 
      ['read', 'manage'].includes(permission.action)
    );
    
    return isAdminRole || hasResourcePermission;
  }, [user]);

  // Calculate filtered sidebar items reactively based on user permissions
  const filteredSidebarItems = useMemo(() => {
    // If user is not loaded or authenticated, return empty array
    if (!user || !isAuthenticated) {
      return [];
    }
    
    return sidebarItems.filter(item => {
      // Dashboard and Profile are always accessible to authenticated users
      if (item.href === '/dashboard' || item.href === '/dashboard/profile') {
        return true;
      }
      
      // Map sidebar items to their corresponding resource permissions
      const resourceMap = {
        '/dashboard/products': 'products',
        '/dashboard/categories': 'categories',
        '/dashboard/enquiries': 'enquiries', 
        '/dashboard/email-templates': 'email-templates',
        '/dashboard/users': 'users',
        '/dashboard/roles': 'roles'
      };
      
      const resource = resourceMap[item.href];
      return resource ? hasPermissionForResource(resource) : true;
    });
  }, [user, isAuthenticated, hasPermissionForResource]);

  // Function declarations - moved before useEffect hooks to avoid reference errors
  const toggleSidebar = useCallback(() => {
    const newSidebarState = !sidebarOpen;
    setSidebarOpen(newSidebarState);
    
    // Only save to localStorage on desktop
    if (!isMobile) {
      localStorage.setItem('sidebarOpen', JSON.stringify(newSidebarState));
    } else {
      // Focus management for accessibility on mobile
      if (newSidebarState) {
        // When opening, focus the close button after animation
        setTimeout(() => {
          const closeButton = document.querySelector('[aria-label="Close navigation menu"]');
          if (closeButton) closeButton.focus();
        }, 300);
      }
    }
  }, [sidebarOpen, isMobile]);
  
  // Close sidebar function for mobile overlay
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
    
    // Return focus to toggle button when closing on mobile
    if (isMobile) {
      setTimeout(() => {
        const toggleButton = document.querySelector('[aria-label*="Open navigation menu"]');
        if (toggleButton) toggleButton.focus();
      }, 300);
    }
  }, [isMobile]);

  // Mobile detection and sidebar state management
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Handle sidebar state based on screen size
      if (mobile) {
        setSidebarOpen(false); // Always closed on mobile by default
      } else {
        // On desktop, check localStorage or default to true
        const savedSidebarState = localStorage.getItem('sidebarOpen');
        if (savedSidebarState !== null) {
          setSidebarOpen(JSON.parse(savedSidebarState));
        } else {
          setSidebarOpen(true);
        }
      }
    };
    
    // Initial check
    checkMobile();
    
    // Add resize listener
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  // Handle fullscreen detection and persistent toggle visibility
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleKeydown = (e) => {
      // Toggle sidebar with Ctrl+B or Cmd+B
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
      // Close sidebar with Escape
      if (e.key === 'Escape' && sidebarOpen) {
        closeSidebar();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeydown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [sidebarOpen, toggleSidebar, closeSidebar]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };



  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Dashboard Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              {/* Toggle Button integrated with navbar */}
              <button
                onClick={toggleSidebar}
                className="p-2 mr-3 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 ease-in-out"
                aria-label={isMobile ? (sidebarOpen ? 'Close navigation menu' : 'Open navigation menu') : (sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar')}
                title={`${sidebarOpen ? 'Close' : 'Open'} sidebar (Ctrl+B)`}
                type="button"
                aria-expanded={sidebarOpen}
                aria-controls="sidebar-navigation"
              >
                {isMobile ? (
                  sidebarOpen ? <FiX size={20} aria-hidden="true" /> : <FiMenu size={20} aria-hidden="true" />
                ) : (
                  sidebarOpen ? <FiChevronLeft size={20} aria-hidden="true" /> : <FiChevronRight size={20} aria-hidden="true" />
                )}
              </button>
              <div className="flex items-center space-x-4">
                <Link to="/" className="flex items-center space-x-2">
                  <img
                    src="/logo.jpg"
                    alt="Company Logo"
                    className="h-10 w-auto"
                  />
                  <h1 className="text-xl font-semibold text-gray-900 hidden sm:block">Dashboard</h1>
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700 hidden sm:block">
                Welcome, <span className="font-medium">{user?.firstName} {user?.lastName}</span>
              </span>
              <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full hidden sm:block">
                {typeof user?.role === 'string' ? user.role : user?.role?.name || 'User'}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
              >
                <FiLogOut size={16} />
                <span className="hidden sm:block">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex pt-16">
        {/* Mobile Overlay */}
          {isMobile && sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ease-in-out animate-in fade-in"
              onClick={closeSidebar}
              aria-hidden="true"
              role="button"
              aria-label="Close sidebar"
            />
          )}
        
        {/* Sidebar */}
        <div 
             id="sidebar-navigation"
             className={`fixed top-0 bottom-0 left-0 z-50 bg-white shadow-lg transition-all duration-300 ease-in-out ${
               isMobile 
                 ? `w-full max-w-sm transform ${
                     sidebarOpen ? 'translate-x-0 animate-in slide-in-from-left' : '-translate-x-full animate-out slide-out-to-left'
                   } ${isFullscreen ? 'shadow-2xl' : ''}`
                 : `top-16 border-r border-gray-200 ${
                     sidebarOpen ? 'w-64' : 'w-16'
                   } ${isFullscreen ? 'shadow-2xl' : ''}`
             }`}
             role="navigation"
             aria-label="Main navigation"
             aria-hidden={isMobile && !sidebarOpen ? 'true' : 'false'}
           >
          <div className="flex flex-col h-full">
            {/* Mobile Header with Close Button */}
            {isMobile && (
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <img
                    src="/logo.jpg"
                    alt="Company Logo"
                    className="h-8 w-auto"
                  />
                  <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
                </div>
                <button
                  onClick={closeSidebar}
                  className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                  aria-label="Close navigation menu"
                  type="button"
                >
                  <FiX size={20} aria-hidden="true" />
                </button>
              </div>
            )}
            
            {/* User Info Section */}
            <div className={`${(sidebarOpen || isMobile) ? 'px-6 pb-4' : 'px-2 pb-4'} ${isMobile ? 'pt-4' : 'pt-4'} border-b border-gray-100`}>
              {(sidebarOpen || isMobile) ? (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <div className="flex items-center mt-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {typeof user?.role === 'string' ? user.role : user?.role?.name || 'User'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center">
                  <div 
                    className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs cursor-pointer hover:scale-105 transition-transform duration-200"
                    title={`${user?.firstName} ${user?.lastName} (${typeof user?.role === 'string' ? user.role : user?.role?.name || 'User'})`}
                  >
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                </div>
              )}
            </div>
            
            <div className={`${(sidebarOpen || isMobile) ? 'p-6' : 'p-2'} flex-1 overflow-y-auto sidebar-scroll`}>
              {(sidebarOpen || isMobile) && <h2 className="text-lg font-semibold text-gray-900 mb-6">Navigation</h2>}
              <nav className={`space-y-2 ${!(sidebarOpen || isMobile) ? 'mt-4' : ''}`}>
                {filteredSidebarItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center ${(sidebarOpen || isMobile) ? 'space-x-3 px-4' : 'justify-center px-2'} py-3 rounded-lg transition-colors duration-200 group ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      } ${!(sidebarOpen || isMobile) ? 'mx-2' : ''}`}
                      title={!(sidebarOpen || isMobile) ? item.name : undefined}
                      onClick={isMobile ? closeSidebar : undefined}
                    >
                      <Icon 
                        className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'} ${!(sidebarOpen || isMobile) ? 'flex-shrink-0' : ''}`} 
                      />
                      {(sidebarOpen || isMobile) && (
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${
                            isActive ? 'text-blue-700' : 'text-gray-900'
                          }`}>
                            {item.name}
                          </div>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
            
            {/* Back to Website Link */}
            <div className={`mt-auto ${(sidebarOpen || isMobile) ? 'px-6 py-4' : 'px-2 py-4'} border-t border-gray-200`}>
              <Link
                to="/"
                className={`flex items-center ${(sidebarOpen || isMobile) ? 'space-x-3 px-4' : 'justify-center px-2'} py-3 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200 ${!(sidebarOpen || isMobile) ? 'mx-2' : ''}`}
                title={!(sidebarOpen || isMobile) ? 'Back to Website' : undefined}
                onClick={isMobile ? closeSidebar : undefined}
              >
                <FiHome className={`h-5 w-5 text-gray-400 ${!(sidebarOpen || isMobile) ? 'flex-shrink-0' : ''}`} />
                {(sidebarOpen || isMobile) && <span className="text-sm font-medium">Back to Website</span>}
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`flex-1 min-h-screen transition-[margin-left] duration-300 ease-in-out ${isMobile ? 'ml-0' : (sidebarOpen ? 'ml-64' : 'ml-16')}`}>
          <main className="p-6 w-full">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;