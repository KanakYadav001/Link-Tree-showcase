import { createContext, useContext, useEffect, useState } from 'react';
import api from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('adminSession');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  // Attempt to load current user session from storage or cookie on mount
  useEffect(() => {
    let isCurrent = true;

    // Grab token from OAuth callback redirect if present
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const urlToken = searchParams.get('token');
      if (urlToken) {
        localStorage.setItem('token', urlToken);
        searchParams.delete('token');
        const cleanQuery = searchParams.toString();
        const newUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, document.title, newUrl);
      }
    }

    async function checkSession() {
      try {
        const response = await api.profile.getProfile();
        if (!isCurrent) return;
        if (response?.profile) {
          const owner = response.profile.owner || {};
          setUser({
            id: owner._id || owner.id,
            fullName: response.profile.displayName || owner.fullName || 'User',
            email: owner.email || '',
            username: response.profile.slug || owner.username || '',
            slug: response.profile.slug,
            profile: response.profile,
          });
        }
      } catch {
        // Not logged in or backend offline
        if (isCurrent) setUser(null);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    checkSession();

    return () => {
      isCurrent = false;
    };
  }, []);

  async function login(credentials) {
    const data = await api.auth.login(credentials);
    if (data?.token) {
      localStorage.setItem('token', data.token);
    }
    try {
      const profileRes = await api.profile.getProfile();
      if (profileRes?.profile) {
        const owner = profileRes.profile.owner || {};
        const activeUser = {
          id: owner._id || owner.id,
          fullName: profileRes.profile.displayName || owner.fullName || data.user?.fullName,
          email: owner.email || data.user?.email,
          username: profileRes.profile.slug || owner.username || data.user?.username,
          slug: profileRes.profile.slug,
          profile: profileRes.profile,
        };
        setUser(activeUser);
        return activeUser;
      }
    } catch {
      // If profile fetch fails, use auth response user
      setUser(data.user);
      return data.user;
    }
    return data.user;
  }

  async function signup(formData) {
    const data = await api.auth.signup(formData);
    if (data?.token) {
      localStorage.setItem('token', data.token);
    }
    try {
      const profileRes = await api.profile.getProfile();
      if (profileRes?.profile) {
        const owner = profileRes.profile.owner || {};
        const activeUser = {
          id: owner._id || owner.id,
          fullName: profileRes.profile.displayName || owner.fullName || data.user?.fullName,
          email: owner.email || data.user?.email,
          username: profileRes.profile.slug || owner.username || data.user?.username,
          slug: profileRes.profile.slug,
          profile: profileRes.profile,
        };
        setUser(activeUser);
        return activeUser;
      }
    } catch {
      setUser(data.user);
    }
    return data.user;
  }

  async function logout() {
    try {
      await api.auth.logout();
    } catch (err) {
      console.warn('Logout request warning:', err);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  }

  async function adminLogin(credentials) {
    const data = await api.admin.login(credentials);
    if (data?.token) {
      sessionStorage.setItem('adminToken', data.token);
    }
    const session = data.admin || { role: 'super_admin' };
    setAdminUser(session);
    sessionStorage.setItem('adminSession', JSON.stringify(session));
    return data;
  }

  async function adminLogout() {
    try {
      await api.admin.logout();
    } finally {
      setAdminUser(null);
      sessionStorage.removeItem('adminSession');
      sessionStorage.removeItem('adminToken');
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser,
        isAuthenticated: !!user,
        isAdminAuthenticated: !!adminUser,
        isLoading,
        login,
        signup,
        logout,
        adminLogin,
        adminLogout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
