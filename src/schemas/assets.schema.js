export const findNearLineSchema = {
  tags: ['Assets'],
  summary: 'Find assets near a line',
  description: 'Returns underground utility assets within a distance buffer of a line segment defined by two coordinates.',
  security: [{ BearerAuth: [] }],
  querystring: {
    type: 'object',
    required: ['lng1', 'lat1', 'lng2', 'lat2'],
    properties: {
      lng1: { type: 'number', description: 'Start point longitude', examples: [-3.6935] },
      lat1: { type: 'number', description: 'Start point latitude', examples: [40.4189] },
      lng2: { type: 'number', description: 'End point longitude', examples: [-3.6845] },
      lat2: { type: 'number', description: 'End point latitude', examples: [40.4202] },
      distance: { type: 'number', minimum: 0, default: 20, description: 'Buffer distance in meters' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              utility_type: { type: 'string', nullable: true },
              component: { type: 'string', nullable: true },
              depth_m: { type: 'number', nullable: true },
              description: { type: 'string', nullable: true },
            },
          },
        },
      },
    },
  },
};
