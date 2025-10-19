import * as jwt from 'jsonwebtoken';

export interface TokenPayload {
  userId: string;
  username: string;
  schoolEmail: string;
  iat?: number;
  exp?: number;
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

export enum TokenType {
  ACCESS = 'access',
  REFRESH = 'refresh',
}

// Safely access jwt.sign for bundler resolution
const jwtSign = (jwt as any).default?.sign ?? jwt.sign;
const jwtVerify = (jwt as any).default?.verify ?? jwt.verify;
const jwtDecode = (jwt as any).default?.decode ?? jwt.decode;

export function generateToken(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  type: TokenType = TokenType.ACCESS
): string {
  const expiresIn = type === TokenType.ACCESS ? JWT_EXPIRES_IN : JWT_REFRESH_EXPIRES_IN;
  return jwtSign(payload, JWT_SECRET, {
    expiresIn,
    issuer: 'aggie-marketplace',
    audience: 'aggie-marketplace-users',
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwtVerify(token, JWT_SECRET, {
      issuer: 'aggie-marketplace',
      audience: 'aggie-marketplace-users',
    }) as TokenPayload;
  } catch {
    return null;
  }
}

export function extractTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader) return null;
  const [scheme, token] = authHeader.split(' ');
  return scheme === 'Bearer' ? token : null;
}

export function generateTokenPair(user: TokenPayload): {
  accessToken: string;
  refreshToken: string;
} {
  return {
    accessToken: generateToken(user, TokenType.ACCESS),
    refreshToken: generateToken(user, TokenType.REFRESH),
  };
}

export function isTokenExpired(token: string): boolean {
  const decoded = jwtDecode(token) as TokenPayload;
  return !decoded?.exp || Date.now() >= decoded.exp * 1000;
}

export function getTokenExpiration(token: string): Date | null {
  const decoded = jwtDecode(token) as TokenPayload;
  return decoded?.exp ? new Date(decoded.exp * 1000) : null;
}

export function refreshAccessToken(refreshToken: string): string | null {
  const payload = verifyToken(refreshToken);
  if (!payload) return null;
  return generateToken(
    {
      userId: payload.userId,
      username: payload.username,
      schoolEmail: payload.schoolEmail,
    },
    TokenType.ACCESS
  );
}

const tokenBlacklist = new Set<string>();

export function blacklistToken(token: string): void {
  tokenBlacklist.add(token);
}

export function isTokenBlacklisted(token: string): boolean {
  return tokenBlacklist.has(token);
}

export function cleanupBlacklist(): void {
  const now = Date.now();
  for (const token of tokenBlacklist) {
    const expiration = getTokenExpiration(token);
    if (expiration && now >= expiration.getTime()) {
      tokenBlacklist.delete(token);
    }
  }
}

setInterval(cleanupBlacklist, 60 * 60 * 1000);