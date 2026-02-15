import { formatResponse } from '../utils/response.js';

export async function getHealth(request, reply) {
  try {
    await request.server.db.query('SELECT 1');
    return formatResponse({
      status: 'ok',
      uptime: process.uptime(),
      database: 'connected',
    });
  } catch {
    return reply.status(503).send({
      success: false,
      message: 'Service unavailable',
      data: {
        status: 'error',
        uptime: process.uptime(),
        database: 'disconnected',
      },
    });
  }
}
