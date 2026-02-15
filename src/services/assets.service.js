import { createBaseService } from './base.service.js';

const assetsService = createBaseService('muddi.v_all_assets', ({ db }) => ({

  async findNearLine({ lng1, lat1, lng2, lat2, distance = 20 }) {
    const result = await db.query(
      `SELECT utility_type, component, depth_m, description
       FROM muddi.v_all_assets
       WHERE ST_DWithin(
           geometry::geography,
           ST_SetSRID(ST_MakeLine(
               ST_MakePoint($1, $2),
               ST_MakePoint($3, $4)
           ), 4326)::geography,
           $5
       )
       ORDER BY depth_m ASC`,
      [lng1, lat1, lng2, lat2, distance],
    );
    return result.rows;
  },

}));

export default assetsService;
