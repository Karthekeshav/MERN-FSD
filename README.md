# FSD-25 — Data Access Control Management System

Three cumulative backend snapshots in the training exercise folder format. Each is a separate runnable Node.js project. The final stage is the dataset-access API for the assigned project. The sample bank-loan domain is not part of this assignment.

| Stage | Purpose | Local port |
|---|---|---|
| 1 | User CRUD foundation (local only; no authentication) | 5001 |
| 2 | JWT login, user management and role enforcement | 5002 |
| 3 | Dataset management, assignments, revocation and backend access checks | 5003 |

The same user schema and password hashing approach are shared by all three stages. Stages 2 and 3 use Bearer JWTs, not the cookie-based authentication from the sample exercise. Use a fresh MongoDB database for each stage.

See the README in each code folder for setup, API endpoints and tests. The actual React frontend and live deployment are separate deliverables. Assignment source: https://drive.google.com/file/d/11Tzv5QQLraXDygaMu7uAOndfBNgXL63i/view

## Verification and use

The three stages were tested locally against MongoDB Atlas on 15 December 2026: stage 1 reported 1/1 passing, stage 2 reported 8/8 passing and stage 3 reported 8/8 passing (including each parent test suite in the Node test runner count). Stage 1 is for local learning only and must not be deployed. Stage 3 is the complete backend exercise; the standalone backend and React frontend are maintained separately.

- Backend: https://github.com/Karthekeshav/backend-MDSA
- Frontend: https://github.com/Karthekeshav/frontend-MDSA

Live deployment URLs are pending. Keep credentials in local environment files; do not commit them.

## Branches

The three feature branches reference the existing stage-completion commits, retained as historical snapshots. They were organized retrospectively, not used to develop those original commits. The documentation branch records this clarification.
