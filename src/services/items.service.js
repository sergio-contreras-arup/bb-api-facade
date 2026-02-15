import { createBaseService } from './base.service.js';

const itemsService = createBaseService('items', ({ db, table }) => ({

  async findByName(name) {
    const result = await db.query(
      `SELECT * FROM ${table} WHERE name ILIKE $1 ORDER BY id`,
      [`%${name}%`],
    );
    return result.rows;
  },

  async findRecent(limit = 5) {
    const result = await db.query(
      `SELECT * FROM ${table} ORDER BY created_at DESC LIMIT $1`,
      [limit],
    );
    return result.rows;
  },

}));

export default itemsService;
