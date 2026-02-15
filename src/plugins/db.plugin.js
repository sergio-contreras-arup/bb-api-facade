import fp from 'fastify-plugin';
import db from '../db/index.js';

async function dbPlugin(fastify) {
  fastify.decorate('db', db);

  fastify.addHook('onClose', async () => {
    await db.closePool();
    fastify.log.info('Database pool closed');
  });
}

export default fp(dbPlugin, { name: 'db' });
