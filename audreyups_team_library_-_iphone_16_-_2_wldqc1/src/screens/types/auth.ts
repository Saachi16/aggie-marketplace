export interface User {
  id: string;
  username: string;
  schoolEmail: string;
  createdAt: string;
  isVerified: boolean;
}

export interface AuthUser extends User {
  // Additional fields for authenticated user
  lastLoginAt?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  schoolEmail: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  token?: string;
  error?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (credentials: RegisterCredentials) => Promise<AuthResponse>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface PasswordResetRequest {
  schoolEmail: string;
}

export interface PasswordResetConfirm {
  schoolEmail: string;
  verificationCode: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// JWT Token payload structure
export interface TokenPayload {
  userId: string;
  username: string;
  schoolEmail: string;
  iat: number;
  exp: number;
}
