# MERN-FSD — classroom exercises 1–5
Each exercise stands alone. Preserve the existing Exercise - 1, 2 and 3 folder paths; exercises 4 and 5 use the trainer's inner folder names.
- Exercise 1: User CRUD
- Exercise 2: JWT cookie authentication
- Exercise 3: Loan requests (PENDING lifecycle)
- Exercise 4: React authentication against Exercise 3
- Exercise 5: Draft-based loan workflow with separate server and client
Read the original PDFs, run npm install in each app, and supply private environment variables locally. Do not commit .env. The example env files have deliberately been omitted. Exercises 4 and 5 have production API rewrites configured for their respective Render backends.
This classroom repository is not the individual FSD-25 dataset access project. The separate backend-MDSA and frontend-MDSA repositories must remain independent.
The Postman collections are smoke checks, not a claim of passing the evaluator's entire suite.

## Live classroom deployments

| Exercise | Frontend | Backend health |
| --- | --- | --- |
| 3 | API only | https://mern-fsd-3.onrender.com/health |
| 4 | https://mern-fsd-exercise-4.vercel.app/ | https://mern-fsd-3.onrender.com/health |
| 5 | https://mern-fsd-exercise-5.vercel.app/ | https://mern-fsd-5.onrender.com/health |

Exercises 1 and 2 run locally for API testing. Exercise 4 reuses the Exercise 3 API. Exercise 5 uses its own backend and database. Render backend root paths are API-only; use `/health` to confirm availability. For Postman, use `http://localhost:5000` for local tests or the corresponding Render base URL for deployed exercises 3 and 5. No credentials are stored here.
