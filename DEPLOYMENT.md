# Deployment log

## Planned hosting setup

- PostgreSQL: Neon
- API: Render Web Service
- Client: Vercel

The providers have not been connected to this project yet. Their current docs support PostgreSQL on Neon, Node web services on Render, and Vite single-page apps on Vercel. Render's free web services spin down after inactivity, so the first API request after a quiet period may take longer. Free-plan limits can change; check each dashboard before creating resources.

## Current status

As of 2026-12-02, the Neon database has been created, migrated, and seeded. The NestJS API is live on Render, and the React client is live on Vercel. The live catalog displayed book cards, a book detail route opened with the expected information, login succeeded, a borrow request was submitted, a study-space booking was confirmed, and a duplicate booking was rejected. The local API unit suite passed 9 tests, the e2e suite passed 2 tests, and both production builds passed.

| Component | Provider | Public URL | Status | Deployment date |
| --- | --- | --- | --- | --- |
| API | Render | [https://library-management-system-5a4q.onrender.com](https://library-management-system-5a4q.onrender.com) | Live | 2026-12-02 |
| Client | Vercel | [https://library-management-system-inky-six.vercel.app](https://library-management-system-inky-six.vercel.app) | Live; catalog, detail, login, and booking verified | 2026-12-02 |
| PostgreSQL | Neon | Do not publish credentials | Created, migrated, and seeded | 2026-12-02 |

## API deployment steps

1. In Render, create a **Web Service**, connect the `library-management-system` GitHub repository, select the production branch, and set the root directory to `api`.
2. Set the build command to `npm install && npx prisma generate && npm run build`; set the start command to `npm run start:prod`.
3. Add production environment variables in the host's secret settings: `DATABASE_URL`, a private `JWT_SECRET` of at least 32 characters, and the librarian seed variables only if the production seed is intentionally being run. Never put secret values in Git or this document.
4. Point `DATABASE_URL` to the production PostgreSQL database. Apply checked-in migrations with `npx prisma migrate deploy` from `api/` as a release step. Run `npx prisma db seed` only when the production data should include the demo catalog and librarian.
5. Add a health check URL and confirm the API responds at `/books` and `/genres` after deployment.
6. Record the provider, deployed API URL, date, and any issues resolved in the table and log below.

## Client deployment steps

1. In Vercel, add a project from the `library-management-system` GitHub repository. Set the root directory to `client`, build command to `npm run build`, and output directory to `dist`.
2. Configure `VITE_API_URL` to the public API URL before the client build. Vite embeds this value in the generated client, so rebuild after changing it.
3. Configure the API's CORS policy to allow the exact public client origin.
4. `client/vercel.json` rewrites browser routes to `index.html`, so direct links such as `/books/:id`, `/login`, and `/register` load in the SPA.
5. Open the deployed client and verify catalog loading, detail links, registration/login, reading list persistence, borrow requests, and space bookings.
6. Record the provider, public client URL, deployment date, and any issues resolved in the table and log below.

## Issues encountered and resolved

Observed setup issues and resolutions are recorded below. Add any further production issues only if they actually occur.

| Date | Component | Observed issue | Resolution | Verified by |
| --- | --- | --- | --- | --- |
| 2026-12-02 | Neon database seed | Seed rejected `LIBRARIAN_PASSWORD` because it did not meet the 12–72 UTF-8 byte requirement | Set a valid private password and reran `npx prisma db seed` | Seed reported 4 genres, 20 books, one librarian, and 3 study spaces |
| 2026-12-02 | Local API development | Another Node process occupied port 3000 (`EADDRINUSE`) | Stopped the old Node process and restarted the Nest API | Nest reported successful startup |

## Final production verification

- [x] API URL and client URL are public and entered in `README.md`.
- [x] Production database migrations are applied and the seed completed.
- [x] Client calls the deployed API, not localhost; the live catalog displays book cards.
- [x] A direct book detail route loads its book information.
- [x] Login succeeds with the seeded librarian account.
- [x] A patron study-space booking is confirmed through the live client.
- [x] A duplicate overlapping booking is rejected by the live API with an already-booked message.
- [x] A patron borrow request displays its confirmation in the live client.
- [x] Add a screenshot of the deployed catalog to the README.
- [x] API unit and e2e suites pass locally; API and client production builds pass.
- [ ] CORS allows the deployed client origin.
- [ ] Auth, catalog, borrow-request, and booking flows work on the deployed site.
- [ ] Screenshots show the deployed application.
