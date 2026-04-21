import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from '../configs';

// ── CORS Configuration ─────────────────────────────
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
  maxAge: 86400, // 24 hours
});

// ── Helmet Security Configuration ──────────────────
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  frameguard: {
    action: 'deny', // Prevent clickjacking
  },
  referrerPolicy: {
    policy: 'no-referrer', // Privacy
  },
  noSniff: true, // Prevent MIME type sniffing
  xssFilter: true, // Enable XSS filter
});

// ── Rate Limiting (Basic) ──────────────────────────
interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const rateLimitStore: RateLimitStore = {};
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100; // requests per window

export function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const key = req.ip || 'unknown';
  const now = Date.now();

  if (!rateLimitStore[key]) {
    rateLimitStore[key] = { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
  }

  const record = rateLimitStore[key];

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
  res.setHeader(
    'X-RateLimit-Reset',
    Math.ceil(record.resetTime / 1000),
  );

  next();
}

// ── Request Size Limit Middleware ──────────────────
export function requestSizeLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const contentLength = parseInt(req.headers['content-length'] || '0', 10);
  const maxSize = 10 * 1024; // 10KB

  if (contentLength > maxSize) {
    res.status(413).json({
      error: 'Payload too large',
      maxSize: `${maxSize / 1024}KB`,
    });
    return;
  }

  next();
}

// ── Input Sanitization Middleware ──────────────────
export function sanitizationMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  // Remove undefined values from body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] === undefined) {
        delete req.body[key];
      }
    });
  }

  next();
}

// ── Security Headers Middleware ────────────────────
export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Disable caching for sensitive data
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  // Remove server signature
  res.removeHeader('Server');
  res.removeHeader('X-Powered-By');

  // Add security headers
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  res.setHeader('Referrer-Policy', 'no-referrer');

  next();
}

// ── Request ID Middleware (for tracing) ────────────
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random()}`;
  req.id = String(requestId);
  res.setHeader('X-Request-ID', requestId);

  next();
}

// Add request ID to Request interface
declare global {
  namespace Express {
    interface Request {
      id?: string;
    }
  }
}
