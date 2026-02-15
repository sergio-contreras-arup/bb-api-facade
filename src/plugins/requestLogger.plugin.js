import fp from 'fastify-plugin';

async function requestLoggerPlugin(fastify) {
  fastify.addHook('onResponse', (request, reply, done) => {
    request.log.info(
      {
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        responseTime: `${Math.round(reply.elapsedTime)}ms`,
      },
      'request completed',
    );
    done();
  });
}

export default fp(requestLoggerPlugin, { name: 'requestLogger' });
