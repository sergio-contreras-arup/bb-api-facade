export function formatResponse(data, message = 'OK') {
  return {
    success: true,
    message,
    data,
  };
}

export function formatPaginatedResponse(data, total, page, limit) {
  return {
    success: true,
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}
