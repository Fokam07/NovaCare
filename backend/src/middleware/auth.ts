import { Request, Response, NextFunction } from 'express';
import { extractToken, verifyToken } from '../utils/jwt';
import { JWTPayload } from '../types';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';

// ── Extend Express Request with user ────────────────
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
      ip?: string;
    }
  }
}

// ── Authentication Middleware ──────────────────────
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (!token) {
      // Log failed auth attempt
      await logAccess(
        undefined,
        AUDIT_ACTIONS.LOGIN_FAILED,
        'AUTH',
        req.ip || 'unknown',
      );

      res.status(401).json({ error: 'Missing or invalid authorization token' });
      return;
    }

    const payload = verifyToken(token);

    if (!payload) {
      // Log failed token verification
      await logAccess(
        undefined,
        AUDIT_ACTIONS.LOGIN_FAILED,
        'AUTH',
        req.ip || 'unknown',
      );

      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    // Attach user to request
    req.user = payload;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
}

// ── Optional Auth Middleware (doesn't fail if no token) ─
export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        req.user = payload;
      }
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next(); // Continue even if auth fails
  }
}

// ── IP Capture Middleware ──────────────────────────
export function ipCaptureMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  (req as any).ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
  next();
}

// ── Request Logging Middleware ─────────────────────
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
      status >= 500
        ? '🔴'
        : status >= 400
          ? '🟡'
          : status >= 300
            ? '🔵'
            : '🟢';

    console.log(
      `${logColor} [${new Date().toISOString()}] ${req.method} ${req.path} - ${status} (${duration}ms) - ${user}`,
    );
  });

  next();
}
