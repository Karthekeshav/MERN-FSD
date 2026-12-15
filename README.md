# FSD-25 — Data Access Control Management System

Three cumulative backend snapshots in the training exercise folder format. Each is a separate runnable Node.js project. The final stage is the dataset-access API for the assigned project. The sample bank-loan domain is not part of this assignment.

| Stage | Purpose | Local port |
|---|---|---|
| 1 | User CRUD foundation (local only; no authentication) | 5001 |
| 2 | JWT login, user management and role enforcement | 5002 |
| 3 | Dataset management, assignments, revocation and backend access checks | 5003 |

The same user schema and password hashing approach are shared by all three stages. Stages 2 and 3 use Bearer JWTs, not the cookie-based authentication from the sample exercise. Use a fresh MongoDB database for each stage.

See the README in each code folder for setup, API endpoints and tests. The actual React frontend and live deployment are separate deliverables. Assignment source: https://drive.google.com/file/d/11Tzv5QQLraXDygaMu7uAOndfBNgXL63i/view

## Apply without losing Git history

Extract this ZIP next to MERN-FSD-final. Back up your existing exercise folders outside the repository first. Replace each entire exercise folder, rather than merging files, to avoid stale loan code or stale environment variables. Keep the .git directory and origin unchanged. Existing training problem PDFs can be retained as reference if your trainer wants them; they describe sample exercises, not this adapted implementation. Review diffs and test each stage before making meaningful commits. Never commit .env files or token/cookie files.

## Limitations

Source adapted from the earlier MDSA-backend-complete.zip available in this conversation, not a fresh clone of the live repository. npm installation requires network access; package locks are generated on your machine. No deployment or live MongoDB test was performed here. No frontend source is included in this exercise archive. Stage 1 must not be deployed.
