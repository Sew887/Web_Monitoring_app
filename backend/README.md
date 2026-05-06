# UptimeGuard — Backend API

> Production-ready REST API for a SaaS uptime-monitoring platform.  
> **Stack**: Node.js · TypeScript · Express · PostgreSQL · Prisma ORM

---

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma       # Data models & DB configuration
│   └── seed.ts             # Demo data seeder
├── src/
│   ├── controllers/
│   │   └── monitor.controller.ts   # HTTP handlers (thin layer)
│   ├── services/
│   │   └── monitor.service.ts      # Business logic
│   ├── routes/
│   │   └── monitor.routes.ts       # Route definitions + middleware wiring
│   ├── middleware/
│   │   ├── validate.middleware.ts  # Generic Zod validation factory
│   │   └── error.middleware.ts     # Global error handler + AppError class
│   ├── validators/
│   │   └── monitor.validator.ts    # Zod schemas for request validation
│   ├── lib/
│   │   └── prisma.ts               # Singleton Prisma client
│   ├── types/
│   │   └── index.ts                # Domain types & DTOs
│   ├── app.ts                      # Express app factory
│   └── index.ts                    # Server entry point
├── .env.example            # Environment variable template
├── tsconfig.json
└── package.json
```

---

## Prerequisites

| Tool       | Version  |
|------------|----------|
| Node.js    | ≥ 18.x   |
| npm        | ≥ 9.x    |
| PostgreSQL | ≥ 14.x   |

---

## Getting Started

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` and set your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/uptimeguard?schema=public"
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

> **Tip**: To create the database quickly with psql:
> ```sql
> CREATE DATABASE uptimeguard;
> ```

### 3. Run database migrations

```bash
npm run db:migrate
```

This will:
- Create all tables (`users`, `monitors`, `check_logs`)
- Generate the Prisma client

### 4. (Optional) Seed with demo data

```bash
npm run db:seed
```

Creates 2 demo users, 3 monitors, and 24 check-log entries.

### 5. Start the development server

```bash
npm run dev
```

The API will be live at **http://localhost:3000**

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server with hot-reload (ts-node-dev) |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm start` | Run compiled production build |
| `npm run db:migrate` | Create a new migration and apply it |
| `npm run db:migrate:prod` | Apply pending migrations (production-safe) |
| `npm run db:generate` | Re-generate Prisma client after schema changes |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:seed` | Seed demo data |
| `npm run db:reset` | Drop all tables and re-run migrations (dev only) |
| `npm run lint` | Type-check without emitting files |

---

## API Reference

### Health Check

```
GET /health
```
```json
{ "status": "ok", "service": "UptimeGuard API", "timestamp": "..." }
```

---

### Monitors

#### `POST /monitors` — Create a monitor

**Request body:**
```json
{
  "url": "https://example.com",
  "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "url": "https://example.com",
    "userId": "uuid",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors:** `400` validation | `404` user not found | `409` duplicate URL

---

#### `GET /monitors` — List all monitors

Optional query param: `?userId=<uuid>` to filter by user.

**Response `200`:**
```json
{
  "success": true,
  "data": [ { "id": "...", "url": "...", "userId": "...", "createdAt": "..." } ]
}
```

---

#### `GET /monitors/:id/logs` — Get check logs for a monitor

Optional query params: `?page=1&limit=20` (max limit: 100)

**Response `200`:**
```json
{
  "success": true,
  "data": [
    { "id": "...", "monitorId": "...", "status": 200, "responseMs": 143, "createdAt": "..." }
  ],
  "total": 48,
  "page": 1,
  "limit": 20,
  "totalPages": 3
}
```

**Errors:** `404` monitor not found

---

## Error Response Format

All errors follow a consistent shape:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": {
    "url": ["url must be a valid URL (include https://)"]
  }
}
```

---

## Architecture Overview

```
Request → Route → Validate Middleware (Zod) → Controller → Service → Prisma → PostgreSQL
                                                        ↓
                                              Global Error Handler
```

- **Routes** — wire HTTP verbs, paths, and middleware
- **Controllers** — parse/respond HTTP, delegate to service, forward errors via `next(err)`
- **Services** — all business logic; throw typed `AppError` for domain errors
- **Validators** — Zod schemas keep validation co-located with the route layer
- **Middleware** — generic, reusable `validate()` factory and global error handler

---

## Production Deployment

```bash
# 1. Build
npm run build

# 2. Apply migrations (never use migrate dev in prod)
npm run db:migrate:prod

# 3. Start
npm start
```

Set `NODE_ENV=production` in your environment — this disables query logging and switches Morgan to `combined` format.
