import { findNearLine } from '../controllers/assets.controller.js';
import { findNearLineSchema } from '../schemas/assets.schema.js';

export default async function assetsRoutes(fastify) {
  const auth = { preHandler: [fastify.authenticate] };

  fastify.get('/api/assets/near-line', { schema: findNearLineSchema, ...auth, handler: findNearLine });
}
