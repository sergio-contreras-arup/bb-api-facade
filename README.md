# bb-api-facade

Reusable template for API facade projects with **Fastify**, **PostgreSQL**, and **JWT**.

Connects to an **existing** PostgreSQL database and exposes base CRUD services consumable from frontends or other systems. This project contains only the API — it does not provision or manage the database.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js (ESM) | Runtime with native ES Modules |
| Fastify | High-performance web framework |
| @fastify/cors | CORS support |
| @fastify/jwt | Built-in JWT authentication |
| @fastify/swagger | OpenAPI 3.0 spec generation |
| @fastify/swagger-ui | Interactive API docs (Swagger UI) |
| fastify-plugin | Encapsulation-breaking plugins |
| pg (node-postgres) | PostgreSQL client — raw SQL, no ORM |
| bcrypt | Password hashing |
| dotenv | Environment variable loading |
| Pino | Structured logging (pino-pretty in development) |
| Docker | Containerized API deployment |

## Project Structure

```
├── package.json
├── .env.example
├── .gitignore
├── Dockerfile                     # Production container image (Node 20 Alpine)
├── docker-compose.yml             # API container orchestration
├── .dockerignore
├── scripts/
│   ├── init.sql                   # Creates tables + test user
│   └── create-user.js             # CLI to create users with hashed password
└── src/
    ├── server.js                  # Entry point
    ├── app.js                     # Fastify app factory
    ├── config/
    │   └── index.js               # Centralized environment variables
    ├── db/
    │   ├── index.js               # pg Pool: query(), transaction(), closePool()
    │   └── queryBuilder.js        # Parameterized SQL builder
    ├── plugins/
    │   ├── db.plugin.js           # Decorates fastify.db
    │   ├── auth.plugin.js         # Registers JWT, decorates fastify.authenticate
    │   ├── swagger.plugin.js      # OpenAPI spec + Swagger UI at /docs
    │   ├── errorHandler.plugin.js # Standardized global error handler
    │   └── requestLogger.plugin.js
    ├── middlewares/
    │   └── authenticate.js        # Reusable preHandler
    ├── routes/
    │   ├── index.js               # Central route registry
    │   ├── health.routes.js       # GET /health
    │   ├── auth.routes.js         # POST /api/auth/login
    │   └── items.routes.js        # CRUD /api/items (example)
    ├── controllers/
    │   ├── health.controller.js
    │   ├── auth.controller.js
    │   └── items.controller.js
    ├── services/
    │   ├── base.service.js        # Generic CRUD factory
    │   ├── auth.service.js        # Login + token generation
    │   └── items.service.js       # Example using base.service
    ├── schemas/
    │   ├── common.schema.js       # Shared fragments (pagination, error)
    │   └── items.schema.js        # JSON Schema validation for items
    └── utils/
        ├── response.js            # Standard response formatters
        ├── errors.js              # AppError, NotFoundError, BadRequestError...
        └── logger.js              # Pino config per environment
```

## Data Flow

```
Request
  → CORS
    → Swagger
      → Route (schema validation + auth preHandler)
        → Controller (extracts params, delegates, formats response)
          → Service (business logic)
            → QueryBuilder (generates parameterized SQL)
              → DB (pg.Pool)
                → PostgreSQL (external)
  → Error Handler → standardized JSON error
  → Request Logger → logs method, url, status, duration
```

### Plugin registration order (src/app.js)

1. `@fastify/cors`
2. `swagger.plugin` (must be before routes)
3. `db.plugin`
4. `auth.plugin`
5. `errorHandler.plugin`
6. `requestLogger.plugin`
7. Routes

## Prerequisites

The API expects an **already running** PostgreSQL instance. Run the initialization script to create the required tables and a test user:

```bash
# Via npm (uses DB connection from .env)
npm run db:init

# Or directly with psql
psql postgresql://postgres:postgres@localhost:5432/geodata -f scripts/init.sql
```

This creates:

| Table | Purpose |
|---|---|
| `users` | Authentication (id, username, password, created_at) |
| `items` | Example CRUD resource (id, name, description, created_at) |

And inserts a test user: `admin` / `admin123`.

To create additional users with hashed passwords:

```bash
npm run db:create-user <username> <password>

# Examples
npm run db:create-user admin admin123
npm run db:create-user sergio mypassword
```

If the username already exists, the password is updated.

## Quick Start

### Option A: Docker

```bash
# 1. Configure environment (point DB_HOST to your PostgreSQL)
cp .env.example .env

# 2. Initialize the database (requires psql or run create-user locally)
npm install && npm run db:init

# 3. Start the API
docker compose up -d

# 4. Verify
curl http://localhost:3000/health
```

### Option B: Local

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Initialize the database
npm run db:init

# 4. Start in development mode (auto-reload)
npm run dev
```

### Environment variables

Edit `.env` to point to your existing database:

```env
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Point to your existing PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=my_database
DB_USER=postgres
DB_PASSWORD=postgres

JWT_SECRET=change-this-to-a-secure-secret
JWT_EXPIRES_IN=8h

CORS_ORIGIN=*
```

## API Documentation (Swagger)

Interactive documentation is available at:

```
http://localhost:3000/docs
```

The Swagger UI lets you explore and test every endpoint directly from the browser.

### How to authenticate in Swagger UI

1. Open `http://localhost:3000/docs`
2. Execute `POST /api/auth/login` with the test credentials to get a token
3. Click the **Authorize** button (lock icon at the top)
4. Paste the token and click **Authorize**
5. All subsequent requests will include the `Authorization: Bearer <token>` header automatically

The token persists across requests within the same browser session (`persistAuthorization: true`).

### Raw OpenAPI spec

The OpenAPI 3.0 JSON spec is also available at:

```
GET /docs/json
```

You can use this URL to import the API into Postman, Insomnia, or any other OpenAPI-compatible tool.

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | No | Health check (DB + uptime) |
| `POST` | `/api/auth/login` | No | Login, returns JWT |
| `GET` | `/api/items` | Yes | List items (paginated) |
| `GET` | `/api/items/search?name=` | Yes | Search items by name (custom query) |
| `GET` | `/api/items/recent?limit=` | Yes | Most recent items (custom query) |
| `GET` | `/api/items/:id` | Yes | Get item by ID |
| `POST` | `/api/items` | Yes | Create item |
| `PUT` | `/api/items/:id` | Yes | Update item |
| `DELETE` | `/api/items/:id` | Yes | Delete item |

## Usage Examples

All examples use `curl`. Replace `localhost:3000` with your host/port.

### Health check

```bash
curl http://localhost:3000/health
```

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "status": "ok",
    "uptime": 12.345,
    "database": "connected"
  }
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

Save the token for subsequent requests:

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."
```

### Create an item

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "First item", "description": "Example description"}'
```

```json
{
  "success": true,
  "message": "Item created",
  "data": {
    "id": 1,
    "name": "First item",
    "description": "Example description",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
}
```

### List items (paginated)

```bash
curl "http://localhost:3000/api/items?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "First item",
      "description": "Example description",
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Get item by ID

```bash
curl http://localhost:3000/api/items/1 \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "id": 1,
    "name": "First item",
    "description": "Example description",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
}
```

### Update item

```bash
curl -X PUT http://localhost:3000/api/items/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "Updated item"}'
```

```json
{
  "success": true,
  "message": "Item updated",
  "data": {
    "id": 1,
    "name": "Updated item",
    "description": "Example description",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
}
```

### Delete item

```bash
curl -X DELETE http://localhost:3000/api/items/1 \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "success": true,
  "message": "Item deleted",
  "data": {
    "id": 1,
    "name": "Updated item",
    "description": "Example description",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
}
```

### Search items by name (custom query)

```bash
curl "http://localhost:3000/api/items/search?name=first" \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": 1,
      "name": "First item",
      "description": "Example description",
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get recent items (custom query)

```bash
curl "http://localhost:3000/api/items/recent?limit=3" \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": 3,
      "name": "Third item",
      "description": "The most recent",
      "created_at": "2025-01-03T00:00:00.000Z"
    },
    {
      "id": 2,
      "name": "Second item",
      "description": null,
      "created_at": "2025-01-02T00:00:00.000Z"
    }
  ]
}
```

### Request without token (401 error)

```bash
curl http://localhost:3000/api/items
```

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

## Adding a New Resource

To add a full CRUD for a new resource (e.g., `products`):

**1. Create the service** — `src/services/products.service.js`

Basic CRUD only:

```js
import { createBaseService } from './base.service.js';

const productsService = createBaseService('products');

export default productsService;
```

CRUD + custom SQL queries:

```js
import { createBaseService } from './base.service.js';

const productsService = createBaseService('products', ({ db, table }) => ({

  async findByCategory(categoryId) {
    const result = await db.query(
      `SELECT * FROM ${table} WHERE category_id = $1 ORDER BY name`,
      [categoryId],
    );
    return result.rows;
  },

  async findExpensive(minPrice) {
    const result = await db.query(
      `SELECT p.*, c.name AS category_name
       FROM ${table} p
       JOIN categories c ON c.id = p.category_id
       WHERE p.price >= $1
       ORDER BY p.price DESC`,
      [minPrice],
    );
    return result.rows;
  },

  async getSalesReport() {
    const result = await db.query(`
      SELECT p.id, p.name, COUNT(s.id)::int AS total_sales, SUM(s.amount) AS revenue
      FROM ${table} p
      LEFT JOIN sales s ON s.product_id = p.id
      GROUP BY p.id, p.name
      ORDER BY revenue DESC NULLS LAST
    `);
    return result.rows;
  },

}));

export default productsService;
```

The second argument to `createBaseService` is a function that receives `{ db, table }` and returns an object with custom methods. These are merged with the base CRUD (`findAll`, `findById`, `create`, `update`, `remove`), allowing you to:

- Write specific SQL with JOINs, aggregations, subqueries, etc.
- Use `db.query(text, params)` directly with `$1, $2...` placeholders
- Use `db.transaction(callback)` for transactional operations
- Access the table name via `table`
- Override base CRUD methods if needed

**2. Create the schema** — `src/schemas/products.schema.js`

```js
import { paginationQuerystring, idParam } from './common.schema.js';

const productProperties = {
  name: { type: 'string', minLength: 1 },
  price: { type: 'number', minimum: 0 },
};

export const getProductsSchema = { querystring: paginationQuerystring };
export const getProductByIdSchema = { params: idParam };
export const createProductSchema = {
  body: { type: 'object', required: ['name', 'price'], properties: productProperties },
};
export const updateProductSchema = {
  params: idParam,
  body: { type: 'object', minProperties: 1, properties: productProperties },
};
export const deleteProductSchema = { params: idParam };

// Schemas for custom endpoints
export const findByCategorySchema = {
  params: { type: 'object', required: ['categoryId'], properties: { categoryId: { type: 'integer' } } },
};
export const findExpensiveSchema = {
  querystring: { type: 'object', properties: { minPrice: { type: 'number', minimum: 0, default: 0 } } },
};
```

**3. Create the controller** — `src/controllers/products.controller.js`

```js
import productsService from '../services/products.service.js';
import { formatResponse, formatPaginatedResponse } from '../utils/response.js';

export async function getProducts(request, reply) {
  const { page = 1, limit = 20 } = request.query;
  const { rows, total } = await productsService.findAll({ page, limit });
  return formatPaginatedResponse(rows, total, page, limit);
}

export async function getProductById(request, reply) {
  const product = await productsService.findById(request.params.id);
  return formatResponse(product);
}

export async function createProduct(request, reply) {
  const product = await productsService.create(request.body);
  reply.status(201);
  return formatResponse(product, 'Product created');
}

export async function updateProduct(request, reply) {
  const product = await productsService.update(request.params.id, request.body);
  return formatResponse(product, 'Product updated');
}

export async function deleteProduct(request, reply) {
  const product = await productsService.remove(request.params.id);
  return formatResponse(product, 'Product deleted');
}

// Handlers for custom queries
export async function getByCategory(request, reply) {
  const products = await productsService.findByCategory(request.params.categoryId);
  return formatResponse(products);
}

export async function getExpensive(request, reply) {
  const products = await productsService.findExpensive(request.query.minPrice);
  return formatResponse(products);
}

export async function getSalesReport(request, reply) {
  const report = await productsService.getSalesReport();
  return formatResponse(report);
}
```

**4. Create the route** — `src/routes/products.routes.js`

```js
import * as ctrl from '../controllers/products.controller.js';
import * as schema from '../schemas/products.schema.js';

export default async function productsRoutes(fastify) {
  const auth = { preHandler: [fastify.authenticate] };

  // Base CRUD
  fastify.get('/api/products', { schema: schema.getProductsSchema, ...auth, handler: ctrl.getProducts });
  fastify.get('/api/products/:id', { schema: schema.getProductByIdSchema, ...auth, handler: ctrl.getProductById });
  fastify.post('/api/products', { schema: schema.createProductSchema, ...auth, handler: ctrl.createProduct });
  fastify.put('/api/products/:id', { schema: schema.updateProductSchema, ...auth, handler: ctrl.updateProduct });
  fastify.delete('/api/products/:id', { schema: schema.deleteProductSchema, ...auth, handler: ctrl.deleteProduct });

  // Custom endpoints
  fastify.get('/api/products/category/:categoryId', { schema: schema.findByCategorySchema, ...auth, handler: ctrl.getByCategory });
  fastify.get('/api/products/expensive', { schema: schema.findExpensiveSchema, ...auth, handler: ctrl.getExpensive });
  fastify.get('/api/products/report/sales', { ...auth, handler: ctrl.getSalesReport });
}
```

**5. Register in** `src/routes/index.js`

```js
import productsRoutes from './products.routes.js';

// Inside the function:
await fastify.register(productsRoutes);
```

## Custom SQL Queries

`createBaseService(table, customQueries)` accepts a function as its second argument to define specific SQL queries encapsulated in the service.

### Signature

```js
createBaseService('table_name', ({ db, table }) => ({
  async myCustomQuery(params) {
    const result = await db.query('SELECT ...', [params]);
    return result.rows;
  },
}));
```

The callback receives:

| Property | Type | Description |
|---|---|---|
| `db.query(text, params)` | `Function` | Executes a parameterized SQL query |
| `db.transaction(callback)` | `Function` | Executes multiple queries in a transaction |
| `table` | `string` | Table name passed to the factory |

### Example: transaction in a custom query

```js
const ordersService = createBaseService('orders', ({ db, table }) => ({

  async createWithItems(orderData, items) {
    return db.transaction(async (client) => {
      const order = await client.query(
        `INSERT INTO ${table} (customer_id, total) VALUES ($1, $2) RETURNING *`,
        [orderData.customerId, orderData.total],
      );

      for (const item of items) {
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
          [order.rows[0].id, item.productId, item.quantity],
        );
      }

      return order.rows[0];
    });
  },

}));
```

### CRUD only vs CRUD + custom

```js
// Generic CRUD only — no custom queries
const tagsService = createBaseService('tags');

// CRUD + specific queries
const itemsService = createBaseService('items', ({ db, table }) => ({
  async findByName(name) {
    const result = await db.query(
      `SELECT * FROM ${table} WHERE name ILIKE $1`,
      [`%${name}%`],
    );
    return result.rows;
  },
}));

// Both have findAll, findById, create, update, remove
// itemsService also has findByName
```

## Response Format

All responses follow a standard format:

**Success (single):**
```json
{ "success": true, "message": "...", "data": { } }
```

**Success (paginated):**
```json
{ "success": true, "data": [], "meta": { "total": 50, "page": 1, "limit": 20, "totalPages": 3 } }
```

**Error:**
```json
{ "success": false, "message": "..." }
```

## Custom Errors

The template includes reusable error classes in `src/utils/errors.js`:

| Class | Status Code |
|---|---|
| `BadRequestError` | 400 |
| `UnauthorizedError` | 401 |
| `ForbiddenError` | 403 |
| `NotFoundError` | 404 |
| `ConflictError` | 409 |
| `AppError` | Configurable (default 500) |

Usage in any service or controller:

```js
import { NotFoundError, BadRequestError } from '../utils/errors.js';

throw new NotFoundError('Product not found');
throw new BadRequestError('The price field is required');
```

The `errorHandler.plugin.js` catches these errors automatically and formats them into the standard response.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start in development mode with auto-reload (nodemon + pino-pretty) |
| `npm start` | Start in production mode |
| `npm run db:init` | Run `scripts/init.sql` against the database (creates tables + test user) |
| `npm run db:create-user <user> <pass>` | Create or update a user with bcrypt-hashed password |

## Docker

The container packages **only the API**. The database must be available externally.

### Files

| File | Purpose |
|---|---|
| `Dockerfile` | Node 20 Alpine image, production-only dependencies |
| `docker-compose.yml` | API container with env_file support |
| `.dockerignore` | Excludes node_modules, .env, .git, etc. from build context |

### Commands

```bash
# Start the API
docker compose up -d

# Rebuild after code changes
docker compose up -d --build

# View logs
docker compose logs -f api

# Stop
docker compose down
```

### Configuration

The container reads all variables from `.env` via `env_file`. The `DB_HOST` in your `.env` must point to a PostgreSQL host reachable from the container (e.g., `host.docker.internal` for a database running on the Docker host, or the actual IP/hostname of your database server).

## License

ISC
