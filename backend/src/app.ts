import express, { type Request, type Response, type NextFunction } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';
import { testConnection, prisma } from './db/prisma';
import logger from './utils/logger';
import {
  corsOptions,
  helmetConfig,
  rateLimitMiddleware,
  sanitizationMiddleware,
  securityHeadersMiddleware,
  requestIdMiddleware,
} from './middleware/security';
import { ipCaptureMiddleware, requestLoggingMiddleware } from './middleware/auth';
import authRoutes from './routes/auth';
import nurseRoutes from './routes/nurses';
import doctorRoutes from './routes/doctors';
import patientRoutes from './routes/patients';
import adminRoutes from './routes/admin';
import secretaryRoutes from './routes/secretary';
import consultationRoutes from './routes/consultations';

const app = express();

// ── Initialize Database ────────────────────────────
let dbReady = false;

async function initializeDatabase() {
  try {
    await testConnection();
    dbReady = true;
    logger.info('Database initialized');
  } catch (error) {
    logger.error('Database initialization failed', { error });
    process.exit(1);
  }
}

// Initialize on startup
initializeDatabase();

// ── Security & Middleware ──────────────────────────
app.use(helmetConfig); // Security headers
app.use(corsOptions); // CORS
app.use(requestIdMiddleware); // Request ID tracking
app.use(ipCaptureMiddleware); // IP capture
app.use(requestLoggingMiddleware); // Request logging

// Body parser with explicit size limit
app.use(express.json({ limit: '10kb' }));

// Rate limiting
app.use(rateLimitMiddleware);

// Input sanitization
app.use(sanitizationMiddleware);

// Security headers on every response
app.use(securityHeadersMiddleware);

// Disable the X-Powered-By header
app.disable('x-powered-by');

// ── Routes ──────────────────────────────────────────

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: {
    persistAuthorization: true,
    displayOperationId: true,
  },
  customCss: '.swagger-ui .topbar { display: none }',
}));

// Swagger JSON
app.get('/swagger.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Vérifier l'état de santé de l'API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: L'API est opérationnelle
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: dbReady ? 'ok' : 'initializing',
    timestamp: new Date().toISOString(),

  });
});

// ── Public Endpoints ──────────────────────────────
// Get all specialties (no auth required)
app.get('/api/specialties', async (_req: Request, res: Response) => {
  try {
    const specialties = await prisma.specialty.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
    });

    res.json(specialties);
  } catch (error) {
    logger.error('Get specialties error', { error });
    res.status(500).json({ error: 'Failed to fetch specialties' });
  }
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Role-based routes
app.use('/api/nurses', nurseRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/secretary', secretaryRoutes);

// ── API Documentation ──────────────────────────────
app.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'Nova Médica API',
    version: '1.0.0',
    description: 'Medical system with RBAC, secure authentication, and patient data management',
    endpoints: {
      health: '/health',
      auth: '/auth',
      nurses: '/nurses',
      doctors: '/doctors',
      patients: '/patients',
      admin: '/admin',
      'api-docs': '/api-docs',
    },
  });
});


app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not found',
    path: _req.path,
  });
});


app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(err.message, { stack: err.stack });


  const isDevelopment = process.env.NODE_ENV === 'development';

  res.status(500).json({
    error: 'Internal server error',
    ...(isDevelopment && { details: err.message, stack: err.stack }),
  });
});

export default app;