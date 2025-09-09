import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const abortController = new AbortController();
    
    const validateToken = async () => {
      try {
        const storedToken = localStorage.getItem('authToken');
        
        if (!storedToken) {
          if (isMounted) setLoading(false);
          return;
        }
        
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${storedToken}`,
            'Content-Type': 'application/json',
          },
          signal: abortController.signal,
        });
        
        if (!isMounted) return;
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data && data.data.user) {
            if (isMounted) {
              setUser(data.data.user);
              setToken(storedToken);
            }
          } else {
            if (isMounted) {
              setUser(null);
              setToken(null);
            }
          }
        } else {
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
          if (isMounted) {
            setUser(null);
            setToken(null);
          }
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          // Handle token validation error silently
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
          if (isMounted) {
            setUser(null);
            setToken(null);
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    validateToken();

    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, []);

  const login = async (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Immediately refresh user data to ensure role/permissions are fully loaded
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data && data.data.user) {
          setUser(data.data.user);
          localStorage.setItem('userData', JSON.stringify(data.data.user));
        }
      }
    } catch (error) {
      // Continue with the original user data if refresh fails
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  };

  const refreshUser = async () => {
    try {
      const storedToken = localStorage.getItem('authToken');
      
      if (!storedToken) {
        return;
      }
      
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data && data.data.user) {
          setUser(data.data.user);
          localStorage.setItem('userData', JSON.stringify(data.data.user));
        }
      } else {
        logout();
      }
    } catch (error) {
      // Handle refresh user error silently
      logout();
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    token,
    login,
    logout,
    refreshUser,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;