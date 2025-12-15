import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile, LoginData } from '../types/auth';
import { AuthService } from '../services/auth.service';

interface AuthContextType {
  user: UserProfile | null;
  login: (loginData: LoginData) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = AuthService.getToken();
      const savedUser = AuthService.getUser();

      if (token && savedUser) {
        try {
          // Verify token is still valid
          const response = await AuthService.getProfile();
          setUser(response.data);
        } catch (error) {
          // Token invalid, clear storage
          AuthService.logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (loginData: LoginData) => {
    try {
      const response = await AuthService.login(loginData);
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    AuthService.logout();
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};