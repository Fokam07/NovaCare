import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from '../configs';

export const corsOptions = cors({
  origin:
    config.cors.origin ||
    (config.isDevelopment
      ? ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001']
      : 'http://localhost:5173'),
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  maxAge: 86400,
});

export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'no-referrer' },
  noSniff: true,
});

// ── Rate Limiting ──────────────────────────────────
interface RateLimitEntry { count: number; resetTime: number }
const rateLimitStore: Record<string, RateLimitEntry> = {};
const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 100;

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.ipAddress ?? req.ip ?? 'unknown';
  const now = Date.now();

  if (!rateLimitStore[key]) {
    rateLimitStore[key] = { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
  }

  const record = rateLimitStore[key]!;

  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + RATE_LIMIT_WINDOW;
  }

  record.count++;

  if (record.count > RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: Math.ceil((record.resetTime - now) / 1000),
    });
    return;
  }

  res.setHeader('X-RateLimit-Limit', RATE_LIMIT_MAX_REQUESTS);
  res.setHeader('X-RateLimit-Remaining', RATE_LIMIT_MAX_REQUESTS - record.count);
  res.setHeader('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000));

  next();
}

// ── Input Sanitization ─────────────────────────────
export function sanitizationMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    for (const key of Object.keys(req.body)) {
      if (req.body[key] === undefined) delete req.body[key];
    }
  }
  next();
}

// ── Cache-Control Headers ──────────────────────────
export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

// ── Request ID ─────────────────────────────────────
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random()}`;
  req.id = String(requestId);
  res.setHeader('X-Request-ID', requestId);
  next();
}

declare global {
  namespace Express {
    interface Request {
      id?: string;
    }
  }
}
