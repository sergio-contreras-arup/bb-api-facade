import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import config from '../config/index.js';

async function swaggerPlugin(fastify) {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'bb-api-facade',
        description: 'Template API middleware — Fastify + PostgreSQL + JWT',
        version: '1.0.0',
      },
      servers: [
        { url: `http://localhost:${config.server.port}`, description: 'Local' },
      ],
      tags: [
        { name: 'Health', description: 'Health check' },
        { name: 'Auth', description: 'Autenticacion' },
        { name: 'Items', description: 'CRUD de items (ejemplo)' },
        { name: 'Assets', description: 'Underground utility assets (MUDDI)' },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      persistAuthorization: true,
    },
  });
}

export default fp(swaggerPlugin, { name: 'swagger' });
