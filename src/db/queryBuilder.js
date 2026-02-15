export function buildSelect(table, options = {}) {
  const {
    columns = ['*'],
    where = {},
    orderBy = 'id',
    order = 'ASC',
    limit,
    offset,
  } = options;

  const cols = columns.join(', ');
  const params = [];
  const conditions = [];

  for (const [key, value] of Object.entries(where)) {
    params.push(value);
    conditions.push(`${key} = $${params.length}`);
  }

  let text = `SELECT ${cols} FROM ${table}`;

  if (conditions.length > 0) {
    text += ` WHERE ${conditions.join(' AND ')}`;
  }

  text += ` ORDER BY ${orderBy} ${order}`;

  if (limit !== undefined) {
    params.push(limit);
    text += ` LIMIT $${params.length}`;
  }

  if (offset !== undefined) {
    params.push(offset);
    text += ` OFFSET $${params.length}`;
  }

  return { text, params };
}

export function buildSelectById(table, id) {
  return {
    text: `SELECT * FROM ${table} WHERE id = $1`,
    params: [id],
  };
}

export function buildInsert(table, data) {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map((_, i) => `$${i + 1}`);

  return {
    text: `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
    params: values,
  };
}

export function buildUpdate(table, id, data) {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const setClauses = keys.map((key, i) => `${key} = $${i + 1}`);

  values.push(id);

  return {
    text: `UPDATE ${table} SET ${setClauses.join(', ')} WHERE id = $${values.length} RETURNING *`,
    params: values,
  };
}

export function buildDelete(table, id) {
  return {
    text: `DELETE FROM ${table} WHERE id = $1 RETURNING *`,
    params: [id],
  };
}

export function buildCount(table, where = {}) {
  const params = [];
  const conditions = [];

  for (const [key, value] of Object.entries(where)) {
    params.push(value);
    conditions.push(`${key} = $${params.length}`);
  }

  let text = `SELECT COUNT(*)::int AS total FROM ${table}`;

  if (conditions.length > 0) {
    text += ` WHERE ${conditions.join(' AND ')}`;
  }

  return { text, params };
}
