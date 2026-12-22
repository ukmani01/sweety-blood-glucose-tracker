import app from './app.js';
import { env } from './config/env.js';
import { checkDatabaseConnection, disconnectDatabase } from './config/prisma.js';

let server;

async function startServer() {
  try {
    await checkDatabaseConnection();
    server = app.listen(env.PORT, () => {
      console.log(`Sweety API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Closing server gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      console.log('Server and database connections closed.');
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
