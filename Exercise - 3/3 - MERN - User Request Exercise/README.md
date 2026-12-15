# FSD-25 — Exercise 3: Dataset access management

Assigned project: Data Access Control Management System. The original training folder name is retained; this implementation is adapted to FSD-25 rather than the sample bank-loan problem.

## Run locally

Requires Node.js 22+ and a test-capable MongoDB Atlas account.

1. `npm install` (generates `package-lock.json`; commit the lockfile).
2. `cp .env.example .env` and set `MONGODB_URI` to a fresh database for this stage (e.g. `fsd25_stage_3`). Do not reuse the old exercise database because its password schema differs.
3. Set `JWT_SECRET` to at least 32 random characters and `ADMIN_PASSWORD` to a unique strong password. Run `node scripts/createAdmin.js`, then remove the password from `.env`.
4. `npm start`; test `http://localhost:5003/api/health`.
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
| POST | /api/datasets | ADMIN |
| PATCH | /api/datasets/:id | ADMIN |
| GET | /api/datasets | ADMIN all; USER assigned only |
| GET | /api/datasets/:id | ADMIN or assigned USER |
| POST | /api/access | ADMIN |
| GET | /api/access | ADMIN |
| DELETE | /api/access/:datasetId/:userId | ADMIN |

## Collections

- `users`: name, email (unique), passwordHash, age (optional), role, tokenVersion, timestamps.
- `datasets`: title, description, createdBy, timestamps.
- `dataset_access`: userId, datasetId, grantedBy, grantedAt; unique userId/datasetId pair.
- Critical rule: regular users can only list/read datasets with a corresponding access assignment. Revocation removes that assignment. Dataset metadata edits are admin-only.
- User deletion uses a MongoDB transaction, requiring Atlas or a replica set.
- Frontend is maintained separately in the main project; use the final stage/backend with the React application. Set FRONTEND_URL to the exact deployed origin. Live links must be added after deployment.

## Verification

Syntax checks performed during packaging. Dependency installation, live database integration tests and deployment must be completed locally; no live URLs or credentials are included.
