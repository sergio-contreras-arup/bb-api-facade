import bcrypt from 'bcrypt';
import db from '../db/index.js';
import { UnauthorizedError } from '../utils/errors.js';

export async function login(fastify, { username, password }) {
  const result = await db.query(
    'SELECT * FROM users WHERE username = $1',
    [username],
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const user = result.rows[0];
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const { password: _, ...userWithoutPassword } = user;

  const token = fastify.jwt.sign({
    id: user.id,
    username: user.username,
  });

  return { token, user: userWithoutPassword };
}
