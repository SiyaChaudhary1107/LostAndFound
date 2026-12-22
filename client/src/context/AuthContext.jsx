import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../api';
import {
  disableDemoMode,
  enableDemoMode,
  getDemoUser,
  isDemoMode,
} from '../utils/demoStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [demoActive, setDemoActive] = useState(isDemoMode());

  const refreshUnreadCount = useCallback(async () => {
    if (!getToken() && !isDemoMode()) {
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

  useEffect(() => {
    async function loadUser() {
      if (isDemoMode()) {
        setUser(getDemoUser());
        setDemoActive(true);
        await refreshUnreadCount();
        setLoading(false);
        return;
      }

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
    disableDemoMode();
    setDemoActive(false);
    setToken(token);
    setUser(userData);
    refreshUnreadCount();
  }

  function startDemo(role = 'admin') {
    enableDemoMode(role);
    setDemoActive(true);
    setUser(getDemoUser());
    refreshUnreadCount();
  }

  function exitDemo() {
    disableDemoMode();
    setDemoActive(false);
    setUser(null);
    setUnreadCount(0);
  }

  async function logout() {
    if (isDemoMode()) {
      exitDemo();
      return;
    }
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
        demoActive,
        startDemo,
        exitDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
