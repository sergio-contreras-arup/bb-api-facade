-- ============================================
-- bb-api-facade: initialization script
-- Run against your existing PostgreSQL database
-- ============================================

-- Users table (required for authentication)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Items table (example CRUD resource)
CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Test user: admin / admin123
INSERT INTO users (username, password)
VALUES ('admin', '$2b$10$aANenR6Kcy88h78oIpoq6O3O4A.JNDmXWis7OzFmMZAWyy2zB0pY.')
ON CONFLICT (username) DO NOTHING;
