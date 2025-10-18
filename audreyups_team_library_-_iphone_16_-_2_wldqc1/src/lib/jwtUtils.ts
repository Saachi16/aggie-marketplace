import jwt from 'jsonwebtoken';
import { TokenPayload } from '../screens/types/auth';

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'; // 7 days
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'; // 30 days

// Token types
export enum TokenType {
  ACCESS = 'access',
  REFRESH = 'refresh',
}

// Generate JWT token
export function generateToken(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  type: TokenType = TokenType.ACCESS
): string {
  const expiresIn = type === TokenType.ACCESS ? JWT_EXPIRES_IN : JWT_REFRESH_EXPIRES_IN;
  
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn,
    issuer: 'aggie-marketplace',
    audience: 'aggie-marketplace-users',
  });
}

// Verify JWT token
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'aggie-marketplace',
      audience: 'aggie-marketplace-users',
    }) as TokenPayload;
    
    return decoded;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
}

// Generate token pair (access + refresh)
export function generateTokenPair(user: {
  id: string;
  username: string;
  schoolEmail: string;
}): { accessToken: string; refreshToken: string } {
  const payload = {
    userId: user.id,
    username: user.username,
    schoolEmail: user.schoolEmail,
  };
  
  return {
    accessToken: generateToken(payload, TokenType.ACCESS),
    refreshToken: generateToken(payload, TokenType.REFRESH),
  };
}

// Check if token is expired
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as TokenPayload;
    if (!decoded || !decoded.exp) return true;
    
    return Date.now() >= decoded.exp * 1000;
  } catch {
    return true;
  }
}

// Get token expiration time
export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as TokenPayload;
    if (!decoded || !decoded.exp) return null;
    
    return new Date(decoded.exp * 1000);
  } catch {
    return null;
  }
}

// Refresh token (generate new access token from refresh token)
export function refreshAccessToken(refreshToken: string): string | null {
  const payload = verifyToken(refreshToken);
  if (!payload) return null;
  
  return generateToken({
    userId: payload.userId,
    username: payload.username,
    schoolEmail: payload.schoolEmail,
  }, TokenType.ACCESS);
}

// Token blacklist (for logout functionality)
const tokenBlacklist = new Set<string>();

export function blacklistToken(token: string): void {
  tokenBlacklist.add(token);
}

export function isTokenBlacklisted(token: string): boolean {
  return tokenBlacklist.has(token);
}

// Clear expired tokens from blacklist periodically
export function cleanupBlacklist(): void {
  const now = Date.now();
  for (const token of tokenBlacklist) {
    const expiration = getTokenExpiration(token);
    if (expiration && now >= expiration.getTime()) {
      tokenBlacklist.delete(token);
    }
  }
}

// Run cleanup every hour
setInterval(cleanupBlacklist, 60 * 60 * 1000);
