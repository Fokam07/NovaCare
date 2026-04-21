import { config } from './configs';
import app from './app';

const server = app.listen(config.port, () => {
  console.log(
    `[${config.env}] écoute sur http://localhost:${config.port}`,
  );
});

const shutdown = (signal: string) => {
  console.log(`${signal} reçu, fermeture du serveur...`);
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('fermeture forcée après 10 secondes');
    process.exit(1);
  }, 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));