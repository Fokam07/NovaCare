import jwt from 'jsonwebtoken';
import { JWTPayload, UserRole } from '../types';
import { config } from '../configs';
import logger from './logger';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';

const JWT_OPTIONS = {
  algorithm: 'HS256' as const,
  issuer: 'nova-medica',
  audience: 'nova-medica-app',
};

export interface TokenPayload {
  id: string;
  email: string;
  role: UserRole;
}

// ── Generate Token ─────────────────────────────────
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRATION,
    algorithm: 'HS256',
    issuer: 'nova-medica',
    audience: 'nova-medica-app',
  });
}

// ── Verify Token ───────────────────────────────────
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'nova-medica',
      audience: 'nova-medica-app',
    }) as JWTPayload;

    return decoded;
  } catch (error) {
    logger.error('Token verification failed', { error });
    return null;
  }
}

// ── Decode Token (without verification) ──────────
export function decodeToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.decode(token) as JWTPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

// ── Access Token ───────────────────────────────────
export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwt.accessTokenSecret, {
    ...JWT_OPTIONS,
    expiresIn: config.jwt.accessTokenExpiresIn as any,
  });
}

export function verifyAccessToken(token: string): { payload: JWTPayload } | { expired: true } | null {
  try {
    const decoded = jwt.verify(token, config.jwt.accessTokenSecret, {
      algorithms: ['HS256'],
      issuer: 'nova-medica',
      audience: 'nova-medica-app',
    }) as JWTPayload;
    return { payload: decoded };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) return { expired: true };
    return null;
  }
}

// ── Refresh Token ──────────────────────────────────
export function generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, config.jwt.refreshTokenSecret, {
    ...JWT_OPTIONS,
    expiresIn: config.jwt.refreshTokenExpiresIn as any,
  });
}

export function verifyRefreshToken(token: string): { sub: string } | null {
  try {
    const decoded = jwt.verify(token, config.jwt.refreshTokenSecret, {
      algorithms: ['HS256'],
      issuer: 'nova-medica',
      audience: 'nova-medica-app',
    }) as { sub: string };
    return decoded;
  } catch {
    return null;
  }
}

// ── Extract Token from Header ──────────────────────
export function extractToken(authHeader?: string): string | null {
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1] || null;
}
