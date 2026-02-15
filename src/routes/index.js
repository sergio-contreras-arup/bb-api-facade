import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import itemsRoutes from './items.routes.js';
import assetsRoutes from './assets.routes.js';

export default async function routes(fastify) {
  await fastify.register(healthRoutes);
  await fastify.register(authRoutes);
  await fastify.register(itemsRoutes);
  await fastify.register(assetsRoutes);
}
