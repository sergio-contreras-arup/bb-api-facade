import { paginationQuerystring, idParam, errorResponse } from './common.schema.js';

const itemProperties = {
  name: { type: 'string', minLength: 1 },
  description: { type: 'string' },
};

const itemObject = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string' },
    description: { type: 'string', nullable: true },
    created_at: { type: 'string', format: 'date-time' },
  },
};

const successItem = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    message: { type: 'string' },
    data: itemObject,
  },
};

const successItemList = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    message: { type: 'string' },
    data: { type: 'array', items: itemObject },
  },
};

const paginatedItemList = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    data: { type: 'array', items: itemObject },
    meta: {
      type: 'object',
      properties: {
        total: { type: 'integer' },
        page: { type: 'integer' },
        limit: { type: 'integer' },
        totalPages: { type: 'integer' },
      },
    },
  },
};

export const getItemsSchema = {
  tags: ['Items'],
  summary: 'Listar items',
  description: 'Retorna items paginados.',
  security: [{ BearerAuth: [] }],
  querystring: paginationQuerystring,
  response: { 200: paginatedItemList, 401: errorResponse },
};

export const getItemByIdSchema = {
  tags: ['Items'],
  summary: 'Obtener item por ID',
  security: [{ BearerAuth: [] }],
  params: idParam,
  response: { 200: successItem, 404: errorResponse, 401: errorResponse },
};

export const createItemSchema = {
  tags: ['Items'],
  summary: 'Crear item',
  security: [{ BearerAuth: [] }],
  body: {
    type: 'object',
    required: ['name'],
    properties: itemProperties,
    examples: [{ name: 'Nuevo item', description: 'Descripcion de ejemplo' }],
  },
  response: { 201: successItem, 400: errorResponse, 401: errorResponse },
};

export const updateItemSchema = {
  tags: ['Items'],
  summary: 'Actualizar item',
  security: [{ BearerAuth: [] }],
  params: idParam,
  body: {
    type: 'object',
    minProperties: 1,
    properties: itemProperties,
    examples: [{ name: 'Nombre actualizado' }],
  },
  response: { 200: successItem, 404: errorResponse, 401: errorResponse },
};

export const deleteItemSchema = {
  tags: ['Items'],
  summary: 'Eliminar item',
  security: [{ BearerAuth: [] }],
  params: idParam,
  response: { 200: successItem, 404: errorResponse, 401: errorResponse },
};

export const searchItemsSchema = {
  tags: ['Items'],
  summary: 'Buscar items por nombre',
  description: 'Busca items cuyo nombre contenga el texto proporcionado (case-insensitive).',
  security: [{ BearerAuth: [] }],
  querystring: {
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', minLength: 1, examples: ['ejemplo'] },
    },
  },
  response: { 200: successItemList, 401: errorResponse },
};

export const getRecentItemsSchema = {
  tags: ['Items'],
  summary: 'Items mas recientes',
  description: 'Retorna los items mas recientes ordenados por fecha de creacion.',
  security: [{ BearerAuth: [] }],
  querystring: {
    type: 'object',
    properties: {
      limit: { type: 'integer', minimum: 1, maximum: 50, default: 5 },
    },
  },
  response: { 200: successItemList, 401: errorResponse },
};
