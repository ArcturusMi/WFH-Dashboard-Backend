# Dexa WFH Dashboard Backend

This repository contains the backend side of WFH Dashboard.

It provides the NestJS API, JWT authentication, role-based authorization, MySQL schema, WFH record validation, local evidence image upload handling, and demo seed data.

## Tech Stack

- NestJS
- TypeScript
- MySQL
- TypeORM
- Docker

## Prerequisites

- Docker (I use Docker Desktop for Windows)

## Environment Setup

Create a local environment file before running Docker:

```powershell
Copy-Item .env.example .env
```

The default `.env.example` values are ready for local Docker usage:

- backend API: `http://localhost:4000`
- MySQL host port: `localhost:3307`
- uploaded evidence base URL: `http://localhost:4000/uploads`

Do not commit real `.env` files.

## How To Run With Docker

Build and start the full backend stack in the background:

```powershell
docker compose up --build -d
```

This starts:

- `mysql`
- `backend`

Run database migrations inside the backend container:

```powershell
docker compose run --rm backend pnpm db:migrate
```

Seed the demo users:

```powershell
docker compose run --rm backend pnpm db:seed
```

After migration and seeding are complete, check the API:

```text
http://localhost:4000/health
```

Check database connectivity:

```text
http://localhost:4000/health/database
```

The seed command is safe to run more than once. It creates or updates the demo users only, and does not create WFH records or evidence files.

Demo accounts:

```text
Admin:
email: admindexa@example.com
password: password123

Normal Employee:
email: normaldexa@example.com
password: password123
```

### After this, the app is ready to use

## Useful Docker Commands

Stop the containers:

```powershell
docker compose down
```

View running containers:

```powershell
docker compose ps
```

View backend logs:

```powershell
docker compose logs -f backend
```

View MySQL logs:

```powershell
docker compose logs -f mysql
```

Reset local Docker data, including the MySQL database and uploaded files:

```powershell
docker compose down -v
```

## API Summary

Auth:

- `POST /auth/login`
- `GET /auth/me`

Admin:

- `POST /users/normal`
- `GET /users/normal`
- `GET /admin/users`
- `GET /admin/records?userId=<normal-user-id>`

Normal Employee:

- `POST /records`
- `GET /records/me`
- `POST /records/:recordId/evidences`

Evidence files are uploaded locally and served from:

```text
http://localhost:4000/uploads
```
