import assetsService from '../services/assets.service.js';
import { formatResponse } from '../utils/response.js';

export async function findNearLine(request, reply) {
  const { lng1, lat1, lng2, lat2, distance } = request.query;
  const assets = await assetsService.findNearLine({ lng1, lat1, lng2, lat2, distance });
  return formatResponse(assets);
}
