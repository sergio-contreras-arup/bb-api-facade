#!/usr/bin/env node

/**
 * Creates a user in the database with a bcrypt-hashed password.
 *
 * Usage:
 *   node scripts/create-user.js <username> <password>
 *
 * Example:
 *   node scripts/create-user.js admin admin123
 *   node scripts/create-user.js sergio mypassword
 */

import bcrypt from 'bcrypt';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const [username, password] = process.argv.slice(2);

if (!username || !password) {
  console.error('Usage: node scripts/create-user.js <username> <password>');
  process.exit(1);
}

const pool = new pg.Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'my_database',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

try {
  const hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (username, password)
     VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password = $2
     RETURNING id, username, created_at`,
    [username, hash],
  );

  const user = result.rows[0];
  console.log(`User created: id=${user.id} username=${user.username}`);
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
} finally {
  await pool.end();
}
