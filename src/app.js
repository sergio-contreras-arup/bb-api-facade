import Fastify from 'fastify';
import cors from '@fastify/cors';
import config from './config/index.js';
import { getLoggerConfig } from './utils/logger.js';
import dbPlugin from './plugins/db.plugin.js';
import authPlugin from './plugins/auth.plugin.js';
import errorHandlerPlugin from './plugins/errorHandler.plugin.js';
import requestLoggerPlugin from './plugins/requestLogger.plugin.js';
import swaggerPlugin from './plugins/swagger.plugin.js';
import routes from './routes/index.js';

export async function buildApp() {
  const app = Fastify({
    logger: getLoggerConfig(),
  });

  // Plugins
  await app.register(cors, { origin: config.cors.origin });
  await app.register(swaggerPlugin);
  await app.register(dbPlugin);
  await app.register(authPlugin);
  await app.register(errorHandlerPlugin);
  await app.register(requestLoggerPlugin);

  // Routes
  await app.register(routes);

  return app;
}
