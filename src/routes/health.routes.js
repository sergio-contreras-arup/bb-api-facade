import { getHealth } from '../controllers/health.controller.js';

export default async function healthRoutes(fastify) {
  fastify.get('/health', {
    schema: {
      tags: ['Health'],
      summary: 'Health check',
      description: 'Verifica el estado del servidor y la conexion a la base de datos.',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                status: { type: 'string', enum: ['ok'] },
                uptime: { type: 'number' },
                database: { type: 'string', enum: ['connected'] },
              },
            },
          },
        },
        503: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                uptime: { type: 'number' },
                database: { type: 'string' },
              },
            },
          },
        },
      },
    },
    handler: getHealth,
  });
}
