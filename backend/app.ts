import express, { type Request, type Response, type NextFunction } from 'express';

const app = express();

// Body parser with explicit size limit — prevents DoS via huge JSON payloads.
// 10kb is plenty for auth/CRUD; bump per-route later if you need file uploads.
app.use(express.json({ limit: '10kb' }));

// Disable the X-Powered-By header — no need to advertise the stack.
app.disable('x-powered-by');

// ── Routes ──────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ── 404 handler ─────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// ── Error handler (must have 4 args for Express to recognize it) ──
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // Log the real error server-side. Never leak stack traces to the client.
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;