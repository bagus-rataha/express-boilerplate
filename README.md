# Express API Boilerplate

REST API boilerplate with Express + TypeScript, Prisma + PostgreSQL, JWT auth (access 5m / refresh 7d with rotation), Zod validation, Zod→OpenAPI Swagger docs, Pino logging, rate limiting, and clean modular architecture.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit DATABASE_URL and JWT secrets in .env

# 3. Setup database (requires running PostgreSQL)
npx prisma migrate dev --name init
npx prisma generate

# 4. Run development
npm run dev

# 5. Open Swagger docs
# http://localhost:8000/api-docs
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload (tsx watch) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run dev migrations |
| `npm run db:migrate:prod` | Run production migrations |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:seed` | Run seed script |

## Project Structure

```
src/
├── common/             # Shared infrastructure
│   ├── config/         # env + database client
│   ├── errors/         # Custom error classes
│   ├── middlewares/    # auth, error handler, rate limiter, logger
│   ├── utils/          # response, jwt, password
│   └── swagger/        # Swagger setup
├── modules/            # Feature modules (validator → service → controller → route)
│   ├── auth/
│   └── user/
├── routes/             # Routes aggregator
└── index.ts            # Entry point
```

## API Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| GET | /health | - | - | Health check |
| POST | /api/auth/register | - | Public | Register new user |
| POST | /api/auth/login | - | Public | Login user |
| POST | /api/auth/refresh | - | - | Refresh access token |
| POST | /api/auth/logout | Bearer | - | Logout (clear session) |
| POST | /api/auth/logout-all | Bearer | - | Logout all devices |
| GET | /api/users/me | Bearer | Auth | Get profile |
| PUT | /api/users/me | Bearer | Auth | Update profile |
| GET | /api/users | Bearer | Auth | List all users |

## Response Format

**Success**

```json
{ "success": true, "message": "...", "data": { ... } }
```

**Validation error (422)**

```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": [{ "field": "email", "message": "Invalid email format" }]
}
```

**General error**

```json
{ "success": false, "message": "...", "data": null }
```

## Architecture Notes

1. Controller → Service (Prisma directly), no repository layer
2. Feature/module-based structure
3. Access token short-lived (5m), no revoke needed
4. Refresh token stored in PostgreSQL with rotation on every refresh
5. Dual auth: httpOnly cookie (browser) + response body (third-party clients)
6. Zod schemas are the single source of truth — Swagger is auto-generated from them
7. Rate limit: per-IP for public routes, per-userId for authenticated routes
8. Custom error classes + global error handler
9. Env vars validated by Zod on startup — app fails fast on misconfiguration
