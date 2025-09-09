import React, { createContext, useContext, useState, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Listen for logout events from API calls
  React.useEffect(() => {
    const handleLogoutEvent = (event) => {
      console.log('Received logout event:', event.detail);
      setIsAuthenticated(false);
      setUser(null);
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    
    return () => {
      window.removeEventListener('auth:logout', handleLogoutEvent);
    };
  }, []);

  const register = async (userData) => {
    setLoading(true);
    try {
      const user = await authAPI.register({
        email: userData.email || '',
        full_name: userData.fullName,
        phone: userData.phone,
        role: 'parent', // Fixed to parent only
        password: userData.password,
      });
      
      // After successful registration, automatically login with mobile number
      return await login(userData.phone, userData.password);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      // Use username field for login (can be email or mobile)
      const loginData = { 
        username: identifier, 
        password 
      };
      
      const data = await authAPI.login(loginData);
      
      // Set authentication state with user data from response
      const userData = { 
        email: data.user.email,
        name: data.user.full_name,
        phone: data.user.phone,
        role: data.user.role,
        id: data.user._id,
        token: data.access_token
      };
      
      // Store both token and user data in localStorage
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user_data', JSON.stringify(userData));
      
      setIsAuthenticated(true);
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  // Check if user is already logged in on app start
  const checkAuthStatus = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    const userDataString = localStorage.getItem('user_data');
    
    if (token && userDataString) {
      try {
        const userData = JSON.parse(userDataString);
        
        // Try to validate token with backend first
        try {
          const currentUser = await authAPI.validateToken();
          // Update user data with fresh data from backend
          const updatedUserData = {
            email: currentUser.email,
            name: currentUser.full_name,
            phone: currentUser.phone,
            role: currentUser.role,
            id: currentUser._id,
            token: token
          };
          
          // Update localStorage with fresh data
          localStorage.setItem('user_data', JSON.stringify(updatedUserData));
          
          setIsAuthenticated(true);
          setUser(updatedUserData);
        } catch (validationError) {
          console.warn('Token validation failed, using cached user data:', validationError);
          // If token validation fails, use cached user data as fallback
          // This handles cases where the validation endpoint might not exist
          setIsAuthenticated(true);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        // If there's an error parsing user data, clear localStorage and reset state
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        setIsAuthenticated(false);
        setUser(null);
      }
    }
    setAuthChecked(true);
  }, []);

  const value = {
    isAuthenticated,
    user,
    loading,
    authChecked,
    login,
    register,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
