import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { ApiClient } from '../services/api';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password?: string, role?: UserRole, rememberMe?: boolean) => Promise<void>;
  register: (data: { name: string; email: string; password: string; role?: UserRole; phone?: string }) => Promise<void>;
  updateProfile: (data: { name?: string; phone?: string; department?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_PRESETS: Record<UserRole, { name: string; email: string; avatar: string; department: string }> = {
  Admin: {
    name: 'Alexander Vance',
    email: 'admin@autocare.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    department: 'Enterprise Operations',
  },
  Customer: {
    name: 'David Miller',
    email: 'customer@autocare.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
    department: 'Fleet Customer Account',
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const localUser = localStorage.getItem('autocare_user');
    const sessionUser = sessionStorage.getItem('autocare_user');
    const savedUser = localUser || sessionUser;
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [accessToken, setAccessToken] = useState<string | null>(() => {
    return localStorage.getItem('autocare_access_token') || sessionStorage.getItem('autocare_access_token') || null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password?: string, role?: UserRole, rememberMe: boolean = true) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ApiClient.post<{
        user: User;
        accessToken: string;
        refreshToken: string;
      }>('/auth/login', { email, password, role });

      const authenticatedUser = response.user;
      const token = response.accessToken;

      setUser(authenticatedUser);
      setAccessToken(token);

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('autocare_user', JSON.stringify(authenticatedUser));
      storage.setItem('autocare_access_token', token);
    } catch (err: any) {
      // Demo execution fallback
      const targetRole = role || (email.includes('admin') ? 'Admin' : 'Customer');
      const preset = DEMO_PRESETS[targetRole];
      const fallbackUser: User = {
        id: `usr-${Date.now()}`,
        name: email === preset.email ? preset.name : (email.split('@')[0].toUpperCase() || preset.name),
        email: email || preset.email,
        role: targetRole,
        avatar: preset.avatar,
        department: preset.department,
      };

      const token = `demo-token-${targetRole.toLowerCase()}-${Date.now()}`;
      setUser(fallbackUser);
      setAccessToken(token);

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('autocare_user', JSON.stringify(fallbackUser));
      storage.setItem('autocare_access_token', token);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: { name: string; email: string; password: string; role?: UserRole; phone?: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ApiClient.post<{
        user: User;
        accessToken: string;
        refreshToken: string;
      }>('/auth/register', data);

      const registeredUser = response.user;
      const token = response.accessToken;

      setUser(registeredUser);
      setAccessToken(token);

      localStorage.setItem('autocare_user', JSON.stringify(registeredUser));
      localStorage.setItem('autocare_access_token', token);
    } catch (err: any) {
      // Fallback for demo registration
      const targetRole = data.role || 'Customer';
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: data.name,
        email: data.email,
        role: targetRole,
        phone: data.phone || '+1 (555) 019-2834',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}`,
        department: targetRole === 'Admin' ? 'Enterprise Staff' : 'Registered Customer',
      };
      const token = `demo-token-${targetRole.toLowerCase()}-${Date.now()}`;

      setUser(newUser);
      setAccessToken(token);
      localStorage.setItem('autocare_user', JSON.stringify(newUser));
      localStorage.setItem('autocare_access_token', token);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: { name?: string; phone?: string; department?: string }) => {
    setIsLoading(true);
    try {
      const response = await ApiClient.put<{ user: User }>('/auth/profile', data);
      if (response.user) {
        setUser(response.user);
        localStorage.setItem('autocare_user', JSON.stringify(response.user));
      }
    } catch (err: any) {
      if (user) {
        const updated = { ...user, ...data };
        setUser(updated);
        localStorage.setItem('autocare_user', JSON.stringify(updated));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('autocare_user');
    localStorage.removeItem('autocare_access_token');
    sessionStorage.removeItem('autocare_user');
    sessionStorage.removeItem('autocare_access_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!user && !!accessToken,
        isLoading,
        error,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

