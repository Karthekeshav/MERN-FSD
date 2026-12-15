# Exercise 2

Run inside this folder using Node.js 22.

1. `npm ci`
2. `Copy-Item .env.example .env` (PowerShell; do not overwrite existing secrets). Set MONGO_URI to the intended exercise database `mern_fsd_jwt_auth`.
3. Generate a distinct JWT secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`. Set JWT_SECRET, ADMIN_PASSWORD and other admin variables. Run `node scripts/createAdmin.js`, then remove ADMIN_PASSWORD from .env.

Run `npm start`, open http://localhost:5000/health. `npm test` runs basic HTTP smoke checks without a database. Import Postman.collection.json and run requests against a fresh exercise database; set adminPassword locally if applicable. The collection is a starter workflow, not every PDF test. Follow the PDF for negative and edge cases. Run only one server at a time or change PORT and baseUrl. Never commit .env or node_modules. Exercise 1 intentionally has public CRUD; do not deploy publicly. Exercise 2 intentionally uses stateless cookie logout as required by the PDF. Exercise 3 uses nontransactional cascade deletion as in the teaching exercise; use transactions in production.
