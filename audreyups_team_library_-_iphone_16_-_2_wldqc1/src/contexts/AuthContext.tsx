import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthContextType, AuthUser, LoginCredentials, RegisterCredentials, AuthResponse } from '../screens/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API base URL
const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';

// Token storage keys
const ACCESS_TOKEN_KEY = 'aggie_marketplace_access_token';
const REFRESH_TOKEN_KEY = 'aggie_marketplace_refresh_token';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from stored tokens
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

      if (accessToken && refreshToken) {
        try {
          // Verify access token
          const response = await fetch(`${API_BASE}/api/auth/me`, {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else if (response.status === 401) {
            // Access token expired, try to refresh
            await refreshAccessToken();
          } else {
            // Clear invalid tokens
            clearTokens();
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          clearTokens();
        }
      }
      
      setIsLoading(false);
    };

    initAuth();
  }, []);

  // Clear tokens from storage
  const clearTokens = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    setUser(null);
  };

  // Refresh access token
  const refreshAccessToken = async (): Promise<boolean> => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
        return true;
      } else {
        clearTokens();
        return false;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      clearTokens();
      return false;
    }
  };

  // Login function
  const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (data.success) {
        // Store tokens
        localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
        setUser(data.user);
        
        return {
          success: true,
          user: data.user,
          token: data.accessToken,
        };
      } else {
        return {
          success: false,
          error: data.error || 'Login failed',
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Network error. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (data.success) {
        return {
          success: true,
          user: data.user,
        };
      } else {
        return {
          success: false,
          error: data.error || 'Registration failed',
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Network error. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      
      if (accessToken) {
        // Notify server about logout
        await fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearTokens();
    }
  };

  // Complete registration with verification code
  const completeRegistration = async (schoolEmail: string, verificationCode: string): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`${API_BASE}/api/auth/complete-registration`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ schoolEmail, verificationCode }),
      });

      const data = await response.json();

      return {
        success: data.success,
        error: data.error,
      };
    } catch (error) {
      console.error('Complete registration error:', error);
      return {
        success: false,
        error: 'Network error. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Change password
  const changePassword = async (currentPassword: string, newPassword: string): Promise<AuthResponse> => {
    try {
      setIsLoading(true);
      
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (!accessToken) {
        return {
          success: false,
          error: 'Not authenticated',
        };
      }

      const response = await fetch(`${API_BASE}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      return {
        success: data.success,
        error: data.error,
      };
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        error: 'Network error. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Get current access token
  const getAccessToken = (): string | null => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  };

  // Check if user is authenticated
  const isAuthenticated = !!user;

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Export additional functions for use in other components
export { API_BASE, ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY };
