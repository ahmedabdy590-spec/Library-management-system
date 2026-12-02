# Deployment log

## Planned hosting setup

- PostgreSQL: Neon
- API: Render Web Service
- Client: Vercel

The providers have not been connected to this project yet. Their current docs support PostgreSQL on Neon, Node web services on Render, and Vite single-page apps on Vercel. Render's free web services spin down after inactivity, so the first API request after a quiet period may take longer. Free-plan limits can change; check each dashboard before creating resources.

## Current status

As of 2026-12-02, the Neon database has been created, migrated, and seeded. The API and client do not yet have confirmed public deployment URLs. The Render and Vercel steps below are still pending; fill in the public URLs and deployment dates after they succeed.

| Component | Provider | Public URL | Status | Deployment date |
| --- | --- | --- | --- | --- |
| API | Render | TBD | Pending | TBD |
| Client | Vercel | TBD | Pending | TBD |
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

No production deployment issues have been confirmed or resolved yet. Add only issues actually observed during deployment, with the cause and fix. Local development issue already resolved: the API could not bind to port 3000 because another Node process was listening; stopping the old process freed the port.

| Date | Component | Observed issue | Resolution | Verified by |
| --- | --- | --- | --- | --- |
| TBD | API/client | Add the actual production issue, if any | Add the actual fix | Add the check performed |

## Final production verification

- [ ] API URL and client URL are public and entered in `README.md`.
- [ ] Production database migrations are applied.
- [ ] Client calls the deployed API, not localhost.
- [ ] CORS allows the deployed client origin.
- [ ] Auth, catalog, borrow-request, and booking flows work on the deployed site.
- [ ] Screenshots show the deployed application.
