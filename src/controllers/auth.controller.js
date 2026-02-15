import { login } from '../services/auth.service.js';
import { formatResponse } from '../utils/response.js';

export async function loginHandler(request, reply) {
  const { username, password } = request.body;
  const result = await login(request.server, { username, password });
  return formatResponse(result, 'Login successful');
}
