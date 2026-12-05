import React, { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/auth';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('maya_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('maya_admin');
    return saved ? JSON.parse(saved) : null;
  });

  const [role, setRole] = useState(() => {
    return localStorage.getItem('maya_role') || 'guest';
  });

  const [loading, setLoading] = useState(true);

  // Sync session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('maya_token');
      if (token) {
        try {
          const res = await authService.getMe();
          if (res.userType === 'admin') {
            setAdmin(res.data);
            setRole(res.data.role);
            setUser(null);
            localStorage.setItem('maya_admin', JSON.stringify(res.data));
            localStorage.setItem('maya_role', res.data.role);
          } else {
            setUser(res.data);
            setRole('user');
            setAdmin(null);
            localStorage.setItem('maya_user', JSON.stringify(res.data));
            localStorage.setItem('maya_role', 'user');
          }
        } catch (err) {
          console.warn('Session expired or invalid:', err?.message);
          handleLogout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const loginWithOTP = async ({ phone, otp, name }) => {
    const res = await authService.verifyOTP({ phone, otp, name });
    setUser(res.user);
    setAdmin(null);
    setRole('user');
    return res;
  };

  const loginAdmin = async ({ email, password }) => {
    const res = await authService.adminLogin({ email, password });
    setAdmin(res.admin);
    setUser(null);
    setRole(res.admin.role);
    return res;
  };

  const handleLogout = useCallback(() => {
    authService.logout();
    setUser(null);
    setAdmin(null);
    setRole('guest');
  }, []);

  const updateUserProfile = async (updates) => {
    const res = await api.put('/user/profile', updates);
    setUser(res.data.data);
    localStorage.setItem('maya_user', JSON.stringify(res.data.data));
    return res.data.data;
  };

  const toggleSavedProperty = async (propertyId) => {
    if (!user || role !== 'user') return false;
    const isSaved = user.savedProperties && user.savedProperties.some(
      (id) => (typeof id === 'string' ? id : id._id) === propertyId
    );

    try {
      if (isSaved) {
        await api.delete(`/user/saved-properties/${propertyId}`);
        setUser((prev) => {
          const updated = {
            ...prev,
            savedProperties: (prev.savedProperties || []).filter(
              (id) => (typeof id === 'string' ? id : id._id) !== propertyId
            )
          };
          localStorage.setItem('maya_user', JSON.stringify(updated));
          return updated;
        });
      } else {
        await api.post(`/user/saved-properties/${propertyId}`);
        setUser((prev) => {
          const updated = {
            ...prev,
            savedProperties: [...(prev.savedProperties || []), propertyId]
          };
          localStorage.setItem('maya_user', JSON.stringify(updated));
          return updated;
        });
      }
      return true;
    } catch (err) {
      console.error('Failed to toggle saved property:', err);
      return false;
    }
  };

  const isSavedProperty = (propertyId) => {
    if (!user || !user.savedProperties) return false;
    return user.savedProperties.some(
      (id) => (typeof id === 'string' ? id : id._id) === propertyId
    );
  };

  const value = {
    user,
    admin,
    role,
    loading,
    isAuthenticated: !!(user || admin),
    isAdmin: role === 'admin' || role === 'main_admin',
    isMainAdmin: role === 'main_admin',
    loginWithOTP,
    loginAdmin,
    logout: handleLogout,
    updateUserProfile,
    toggleSavedProperty,
    isSavedProperty
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};
