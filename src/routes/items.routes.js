import {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  searchItems,
  getRecentItems,
} from '../controllers/items.controller.js';
import {
  getItemsSchema,
  getItemByIdSchema,
  createItemSchema,
  updateItemSchema,
  deleteItemSchema,
  searchItemsSchema,
  getRecentItemsSchema,
} from '../schemas/items.schema.js';

export default async function itemsRoutes(fastify) {
  const auth = { preHandler: [fastify.authenticate] };

  fastify.get('/api/items', { schema: getItemsSchema, ...auth, handler: getItems });
  fastify.get('/api/items/search', { schema: searchItemsSchema, ...auth, handler: searchItems });
  fastify.get('/api/items/recent', { schema: getRecentItemsSchema, ...auth, handler: getRecentItems });
  fastify.get('/api/items/:id', { schema: getItemByIdSchema, ...auth, handler: getItemById });
  fastify.post('/api/items', { schema: createItemSchema, ...auth, handler: createItem });
  fastify.put('/api/items/:id', { schema: updateItemSchema, ...auth, handler: updateItem });
  fastify.delete('/api/items/:id', { schema: deleteItemSchema, ...auth, handler: deleteItem });
}
