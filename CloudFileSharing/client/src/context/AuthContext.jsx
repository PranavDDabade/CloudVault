import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService';
import { setAuthToken } from '../services/api';
import { clearCache } from '../utils/pageCache';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

const TOKEN_KEY = 'cloudvault_token';
const USER_KEY = 'cloudvault_user';

const readSavedUser = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  // Open with the last known profile so pages can start loading their data at once.
  // The server still checks the token on every request.
  const [user, setUser] = useState(readSavedUser);
  const [loading, setLoading] = useState(() => !user);
  const [token, setToken] = useState(() => localStorage.getItem('cloudvault_token'));

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('cloudvault_token');
      if (savedToken) {
        setAuthToken(savedToken);
        try {
          const { data } = await authService.getMe();
          setUser(data.user);
        } catch (err) {
          // Sign out only if the server refused the token, not when it is slow or asleep
          if ([401, 404].includes(err.response?.status)) {
            localStorage.removeItem(TOKEN_KEY);
            setAuthToken(null);
            setUser(null);
            clearCache();
          }
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  useEffect(() => {
    try {
      if (user) {
        const { password, emailVerifyToken, resetPasswordToken, ...profile } = user; // never keep secrets
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch { /* storage full or blocked */ }
  }, [user]);

  const login = useCallback(async (credentials) => {
    const { data } = await authService.login(credentials);
    const { token: newToken, user: userData } = data;
    clearCache();
    localStorage.setItem('cloudvault_token', newToken);
    setAuthToken(newToken);
    setToken(newToken);
    setUser(userData);
    return data;
  }, []);

  const register = useCallback(async (userData) => {
    const { data } = await authService.register(userData);
    if (data.token) {
      localStorage.setItem('cloudvault_token', data.token);
      setAuthToken(data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (_) {}
    localStorage.removeItem('cloudvault_token');
    setAuthToken(null);
    setToken(null);
    setUser(null);
    clearCache();
    toast.success('Logged out successfully');
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateUser,
  }), [user, token, loading, login, register, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
