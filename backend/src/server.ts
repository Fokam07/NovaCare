import { config } from './configs';
import app from './app';
import logger from './utils/logger';

const server = app.listen(config.port, () => {
  logger.info(`écoute sur http://localhost:${config.port}`);
});

const shutdown = (signal: string) => {
  logger.warn(`${signal} reçu, fermeture du serveur...`);
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('fermeture forcée après 10 secondes');
    process.exit(1);
  }, 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));