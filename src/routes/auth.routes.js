import { loginHandler } from '../controllers/auth.controller.js';

export default async function authRoutes(fastify) {
  fastify.post('/api/auth/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Login',
      description: 'Autentica con username y password, retorna un JWT.',
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', minLength: 1, examples: ['admin'] },
          password: { type: 'string', minLength: 1, examples: ['admin123'] },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                token: { type: 'string' },
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    username: { type: 'string' },
                    created_at: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
          },
        },
      },
    },
    handler: loginHandler,
  });
}
