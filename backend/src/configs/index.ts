import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),

  // Database
  POSTGRES_HOST: z.string().min(1),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_DB: z.string().min(1),
  POSTGRES_USER: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(5, 'POSTGRES_PASSWORD must be at least 5 characters'),

  // JWT
  JWT_SECRET: z.string().min(10, 'JWT_SECRET must be at least 10 characters'),
  ACCESS_TOKEN_SECRET: z.string().min(10, 'ACCESS_TOKEN_SECRET must be at least 10 characters'),
  REFRESH_TOKEN_SECRET: z.string().min(10, 'REFRESH_TOKEN_SECRET must be at least 10 characters'),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),

  // Redis
  REDIS_URL: z.string().url('REDIS_URL must be a valid URL'),

  // Encryption
  ENCRYPTION_KEY: z.string().min(32, 'ENCRYPTION_KEY must be at least 32 characters'),

  // CORS
  CORS_ORIGIN: z.string().optional(),

  // App
  APP_NAME: z.string().default('Nova Médica'),
  APP_VERSION: z.string().default('1.0.0'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const errors = parsed.error.issues
    .map((issue: any) => `  • ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');

  process.stderr.write('Invalid environment variables:\n' + errors + '\n');
  process.exit(1);
}

const env = parsed.data;

// ── Build DATABASE_URL ────────────────────────────
const databaseUrl = `postgresql://${env.POSTGRES_USER}:${env.POSTGRES_PASSWORD}@${env.POSTGRES_HOST}:${env.POSTGRES_PORT}/${env.POSTGRES_DB}?schema=public`;

export const config = Object.freeze({
  env: env.NODE_ENV,
  port: env.PORT,
  isProduction: env.NODE_ENV === 'production',
  isDevelopment: env.NODE_ENV === 'development',
  databaseUrl,

  postgres: Object.freeze({
    host: env.POSTGRES_HOST,
    port: env.POSTGRES_PORT,
    database: env.POSTGRES_DB,
    user: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
  }),

  jwt: Object.freeze({
    secret: env.JWT_SECRET,
    accessTokenSecret: env.ACCESS_TOKEN_SECRET,
    refreshTokenSecret: env.REFRESH_TOKEN_SECRET,
    accessTokenExpiresIn: env.ACCESS_TOKEN_EXPIRES_IN,
    refreshTokenExpiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
  }),

  redis: Object.freeze({
    url: env.REDIS_URL,
  }),

  encryption: Object.freeze({
    key: env.ENCRYPTION_KEY,
  }),

  cors: Object.freeze({
    origin: env.CORS_ORIGIN,
  }),

  app: Object.freeze({
    name: env.APP_NAME,
    version: env.APP_VERSION,
  }),
});

export type Config = typeof config;