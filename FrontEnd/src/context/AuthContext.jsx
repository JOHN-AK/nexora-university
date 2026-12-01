import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { performTokenRefresh, setMemoryAccessToken, clearMemoryAccessToken } from '../services/api';

/**
 * Authentication Context
 * Manages user authentication state in memory, login, logout, and session restoration.
 */

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing session on initial load by attempting token refresh via single-flight helper
  useEffect(() => {
    let isMounted = true;
    const restoreSession = async () => {
      try {
        const accessToken = await performTokenRefresh();
        const meResponse = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (isMounted) {
          setUser(meResponse.data.data);
        }
      } catch (err) {
        // No active session or refresh failed
        clearMemoryAccessToken();
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Common login handler
   */
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await api.post('/auth/login', { email, password });
      const { user: userData, accessToken } = response.data.data;

      setMemoryAccessToken(accessToken);
      setUser(userData);

      return { success: true, role: userData.role };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(message);
      return { success: false, message };
    }
  };

  /**
   * Logout handler
   */
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearMemoryAccessToken();
      setUser(null);
      window.location.href = '/login';
    }
  };

  /**
   * Check if user has specific role
   */
  const hasRole = (role) => {
    return user?.role === role;
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    hasRole,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
