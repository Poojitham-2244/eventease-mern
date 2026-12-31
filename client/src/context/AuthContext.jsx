import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('eventease_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore authenticated user on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('eventease_token');
      const savedUser = localStorage.getItem('eventease_user');

      if (savedToken && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setToken(savedToken);
          // Verify with backend
          const res = await authService.getProfile();
          if (res?.data) {
            setUser(res.data);
            localStorage.setItem('eventease_user', JSON.stringify(res.data));
          }
        } catch (error) {
          console.warn('Session expired or invalid, logging out:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const { token: receivedToken, user: receivedUser } = res;

    setToken(receivedToken);
    setUser(receivedUser);
    localStorage.setItem('eventease_token', receivedToken);
    localStorage.setItem('eventease_user', JSON.stringify(receivedUser));

    return receivedUser;
  };

  // Register handler
  const register = async (userData) => {
    const res = await authService.register(userData);
    const { token: receivedToken, user: receivedUser } = res;

    setToken(receivedToken);
    setUser(receivedUser);
    localStorage.setItem('eventease_token', receivedToken);
    localStorage.setItem('eventease_user', JSON.stringify(receivedUser));

    return receivedUser;
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('eventease_token');
    localStorage.removeItem('eventease_user');
    localStorage.removeItem('selectedEventId');
  };

  // Update profile in state
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('eventease_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use Auth Context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
