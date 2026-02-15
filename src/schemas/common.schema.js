export const paginationQuerystring = {
  type: 'object',
  properties: {
    page: { type: 'integer', minimum: 1, default: 1 },
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
  },
};

export const idParam = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
  },
  required: ['id'],
};

export const errorResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', enum: [false] },
    message: { type: 'string' },
  },
};
