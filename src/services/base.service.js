import db from '../db/index.js';
import {
  buildSelect,
  buildSelectById,
  buildInsert,
  buildUpdate,
  buildDelete,
  buildCount,
} from '../db/queryBuilder.js';
import { NotFoundError } from '../utils/errors.js';

export function createBaseService(tableName, customQueries) {
  async function findAll(options = {}) {
    const { page = 1, limit = 20, where = {}, orderBy = 'id', order = 'ASC' } = options;
    const offset = (page - 1) * limit;

    const selectQuery = buildSelect(tableName, { where, orderBy, order, limit, offset });
    const countQuery = buildCount(tableName, where);

    const [dataResult, countResult] = await Promise.all([
      db.query(selectQuery.text, selectQuery.params),
      db.query(countQuery.text, countQuery.params),
    ]);

    return {
      rows: dataResult.rows,
      total: countResult.rows[0].total,
    };
  }

  async function findById(id) {
    const { text, params } = buildSelectById(tableName, id);
    const result = await db.query(text, params);

    if (result.rows.length === 0) {
      throw new NotFoundError(`${tableName} with id ${id} not found`);
    }

    return result.rows[0];
  }

  async function create(data) {
    const { text, params } = buildInsert(tableName, data);
    const result = await db.query(text, params);
    return result.rows[0];
  }

  async function update(id, data) {
    await findById(id);
    const { text, params } = buildUpdate(tableName, id, data);
    const result = await db.query(text, params);
    return result.rows[0];
  }

  async function remove(id) {
    await findById(id);
    const { text, params } = buildDelete(tableName, id);
    const result = await db.query(text, params);
    return result.rows[0];
  }

  const base = { findAll, findById, create, update, remove };

  if (typeof customQueries === 'function') {
    const custom = customQueries({ db, table: tableName });
    return { ...base, ...custom };
  }

  return base;
}
