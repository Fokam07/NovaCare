import { Request, Response, NextFunction } from 'express';
import { extractToken, verifyAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { JWTPayload } from '../types';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { hasRefreshToken, revokeRefreshToken, saveRefreshToken } from '../utils/tokenStore';

export const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // seconds

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
      ipAddress?: string;
      refreshUserId?: string;
      newRefreshToken?: string;
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const ip = req.ipAddress ?? 'unknown';
  const token = extractToken(req.headers.authorization);

  if (!token) {
    await logAccess(undefined, AUDIT_ACTIONS.LOGIN_FAILED, 'AUTH', ip);
    res.status(401).json({ code: 'TOKEN_MISSING', error: 'Authorization token required' });
    return;
  }

  const result = verifyAccessToken(token);

  if (!result) {
    await logAccess(undefined, AUDIT_ACTIONS.LOGIN_FAILED, 'AUTH', ip);
    res.status(401).json({ code: 'TOKEN_INVALID', error: 'Token is invalid' });
    return;
  }

  if ('expired' in result) {
    res.status(401).json({ code: 'TOKEN_EXPIRED', error: 'Token has expired' });
    return;
  }

  req.user = result.payload;
  next();
}

export async function refreshMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token: string | undefined = req.cookies?.refreshToken;

  if (!token) {
    res.status(401).json({ code: 'REFRESH_MISSING', error: 'Refresh token required' });
    return;
  }

  const decoded = verifyRefreshToken(token);

  if (!decoded?.sub) {
    res.clearCookie('refreshToken');
    res.status(401).json({ code: 'REFRESH_INVALID', error: 'Refresh token is invalid or expired' });
    return;
  }

  const userId = decoded.sub;
  const isValid = await hasRefreshToken(userId, token);

  if (!isValid) {
    res.clearCookie('refreshToken');
    res.status(401).json({ code: 'REFRESH_REUSE', error: 'Refresh token already used or revoked' });
    return;
  }

  await revokeRefreshToken(userId, token);

  const newRefreshToken = generateRefreshToken(userId);
  await saveRefreshToken(userId, newRefreshToken, REFRESH_TOKEN_TTL);

  req.refreshUserId = userId;
  req.newRefreshToken = newRefreshToken;
  next();
}

export function ipCaptureMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.ipAddress = req.ip || req.socket?.remoteAddress || 'unknown';
  next();
}

export function requestLoggingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const user = req.user?.email || 'anonymous';

    const logColor =
      status >= 500 ? '🔴' : status >= 400 ? '🟡' : status >= 300 ? '🔵' : '🟢';

    console.log(
      `${logColor} [${new Date().toISOString()}] ${req.method} ${req.path} - ${status} (${duration}ms) - ${user}`,
    );
  });

  next();
}
