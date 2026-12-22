import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!getToken()) {
      setUnreadCount(0);
      return;
    }
    try {
      const data = await apiRequest('/api/notifications');
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore silently on background badge refresh
    }
  }, []);

  // Load current user on first visit if a token is saved
  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest('/api/auth/me');
        setUser(data.user);
        await refreshUnreadCount();
      } catch {
        setToken('');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [refreshUnreadCount]);

  function loginSuccess(token, userData) {
    setToken(token);
    setUser(userData);
    refreshUnreadCount();
  }

  async function logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Client still clears token even if request fails
    }
    setToken('');
    setUser(null);
    setUnreadCount(0);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        unreadCount,
        setUnreadCount,
        refreshUnreadCount,
        loginSuccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
