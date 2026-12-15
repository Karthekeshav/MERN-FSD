# FSD-25 — Exercise 2: JWT authentication and RBAC

Assigned project: Data Access Control Management System. The original training folder name is retained; this implementation is adapted to FSD-25 rather than the sample bank-loan problem.

## Run locally

Requires Node.js 22+ and a test-capable MongoDB Atlas account.

1. `npm install` (generates `package-lock.json`; commit the lockfile).
2. `cp .env.example .env` and set `MONGODB_URI` to a fresh database for this stage (e.g. `fsd25_stage_2`). Do not reuse the old exercise database because its password schema differs.
3. Set `JWT_SECRET` to at least 32 random characters and `ADMIN_PASSWORD` to a unique strong password. Run `node scripts/createAdmin.js`, then remove the password from `.env`.
4. `npm start`; test `http://localhost:5002/api/health`.
5. In a second terminal, set `MONGODB_TEST_URI` in `.env` to a test-capable Atlas URI and run `npm test`. Tests use and remove a fresh randomly named database. Never use a production-only account. `npm run test:syntax` works without a database.
6. Import `Postman.collection.json`, set the password variables locally and run requests in order against a disposable stage database. Do not export saved secrets or tokens. Use unique email values on repeated runs.

## Endpoints

| Method | Path | Access |
|---|---|---|
| GET | /api/health | Public health check |
| POST | /api/auth/register | Public; USER only |
| POST | /api/auth/login | Public; returns Bearer JWT |
| GET | /api/auth/me | Authenticated |
| POST | /api/users | ADMIN |
| GET | /api/users | ADMIN |
| GET | /api/users/:id | ADMIN |
| PATCH | /api/users/:id | ADMIN |
| PUT | /api/users/:id | ADMIN |
| DELETE | /api/users/:id | ADMIN |

## Collections

- `users`: name, email (unique), passwordHash, age (optional), role, tokenVersion, timestamps.

## Verification

Syntax checks performed during packaging. Dependency installation, live database integration tests and deployment must be completed locally; no live URLs or credentials are included.
