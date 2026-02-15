import itemsService from '../services/items.service.js';
import { formatResponse, formatPaginatedResponse } from '../utils/response.js';

export async function getItems(request, reply) {
  const { page = 1, limit = 20 } = request.query;
  const { rows, total } = await itemsService.findAll({ page, limit });
  return formatPaginatedResponse(rows, total, page, limit);
}

export async function getItemById(request, reply) {
  const item = await itemsService.findById(request.params.id);
  return formatResponse(item);
}

export async function createItem(request, reply) {
  const item = await itemsService.create(request.body);
  reply.status(201);
  return formatResponse(item, 'Item created');
}

export async function updateItem(request, reply) {
  const item = await itemsService.update(request.params.id, request.body);
  return formatResponse(item, 'Item updated');
}

export async function deleteItem(request, reply) {
  const item = await itemsService.remove(request.params.id);
  return formatResponse(item, 'Item deleted');
}

export async function searchItems(request, reply) {
  const items = await itemsService.findByName(request.query.name);
  return formatResponse(items);
}

export async function getRecentItems(request, reply) {
  const { limit = 5 } = request.query;
  const items = await itemsService.findRecent(limit);
  return formatResponse(items);
}
