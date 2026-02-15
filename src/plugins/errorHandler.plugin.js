import fp from 'fastify-plugin';
import { AppError } from '../utils/errors.js';

async function errorHandlerPlugin(fastify) {
  fastify.setErrorHandler((error, request, reply) => {
    const statusCode = error.statusCode || 500;

    // Fastify validation errors
    if (error.validation) {
      return reply.status(400).send({
        success: false,
        message: 'Validation error',
        errors: error.validation,
      });
    }

    // Custom AppError
    if (error instanceof AppError) {
      return reply.status(statusCode).send({
        success: false,
        message: error.message,
      });
    }

    // Unexpected errors
    request.log.error(error);
    return reply.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).send({
      success: false,
      message: statusCode === 500 ? 'Internal server error' : error.message,
    });
  });
}

export default fp(errorHandlerPlugin, { name: 'errorHandler' });
