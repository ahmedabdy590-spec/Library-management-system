# Library Management System

A patron-facing library app for discovering books, saving a reading list, registering and signing in, requesting books, and booking study spaces. Librarians can manage the catalog and process borrow requests. The project supports **UN Sustainable Development Goal 4: Quality Education** by making reading resources and study spaces easier to find.

## Capstone submission

### Features

- Search and filter a paginated book catalog, then open a book's detail page.
- Register and log in as a patron; librarian-only catalog and request actions use JWT role guards.
- Save a reading list in the browser and submit borrow requests.
- Book study spaces with server-side checks that prevent overlapping reservations.
- Track borrow-request statuses and calculate late-return fines on the server.

### Tech stack

- **Client:** React, Vite, React Router, Axios, CSS
- **API:** NestJS, TypeScript, Passport JWT, class-validator
- **Data:** PostgreSQL, Prisma ORM
- **Tests:** Vitest, Nest testing utilities, Supertest

### Live application

- Frontend: [Library Management System](https://library-management-system-inky-six.vercel.app/)
- API: [Library API](https://library-management-system-5a4q.onrender.com/)
- Books endpoint: [GET /books](https://library-management-system-5a4q.onrender.com/books)

The app was deployed on 2026-12-02. These are the public production URLs; local development still uses `http://localhost:5173` and `http://localhost:3000`.

### Screenshots

The following screenshot shows the deployed catalog:

![Live library catalog showing search, genre filtering, and book cards](docs/screenshots/catalog.png)

Additional captures of the book detail and booking pages can be added to `docs/screenshots/` for the presentation.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the deployment log, [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for individual contribution entries, and [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for a six-minute walkthrough outline.

## Quick start

Requirements: Node.js compatible with the locked package versions, npm, and a reachable PostgreSQL database.

1. In `api/`, copy `.env.example` to `.env` and set `DATABASE_URL`, a private `JWT_SECRET` (at least 32 characters), and the librarian seed variables. Never commit `.env`.
2. Install, migrate, seed, and start the API:

   ```sh
   cd api
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   npm run start:dev
   ```

3. In a second terminal, set `client/.env` to `VITE_API_URL=http://localhost:3000`, then start the client:

   ```sh
   cd client
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

For a new local development database, use `npx prisma migrate dev` instead of `migrate deploy`. The `migrate dev` command creates migrations; `migrate deploy` applies the checked-in migrations in production.

Run the API checks from `api/`:

```sh
npm test
npm run test:e2e
npm run build
```

Latest local verification: `npm test` passed 9 unit tests, `npm run test:e2e` passed 2 end-to-end tests, and both the API and client production builds completed successfully.

## Learn the data flow

1. `api/prisma/schema.prisma` is the blueprint: models become database tables, fields become columns, and relation declarations become foreign keys.
2. `prisma migrate dev` compares that blueprint with the database and creates a versioned SQL migration. The migration changes the database structure; it does not add the sample books.
3. `prisma db seed` runs `api/prisma/seed.ts`. It creates four genres and twenty books. Upserts make rerunning it safe: genres are keyed by slug and books by ISBN.
4. Nest starts `api/src/prisma/prisma.service.ts`, which opens the PostgreSQL connection. Controllers and services can then use the injected Prisma client to query the data.

## Set up PostgreSQL

Create a PostgreSQL database with a provider such as Neon or Supabase. From the `api/` directory, copy `.env.example` to `.env` and replace the placeholder with the connection string from your provider. Keep `.env` private; only `.env.example` belongs in source control.

```sh
cd api
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

On Windows PowerShell, from `api/`, copy the sample with `Copy-Item .env.example .env`.

The hosted database migration and seed commands require a valid `DATABASE_URL` and network access to the database. `prisma migrate dev` creates a migration under `prisma/migrations`; commit that migration along with the schema.

## Schema Decisions

`api/prisma/schema.prisma` defines `Book` to reference `Genre` through `genreId`, and Prisma's `@relation` declaration maps that field to the genre's `id`. This is a relational design: each genre is stored once, books point to that shared row, and PostgreSQL can enforce that every book's genre exists. Renaming a genre requires updating one row instead of editing every book. It also makes genre-based queries and counts straightforward. `onDelete: Restrict` prevents deleting a genre while books still use it; reassign or remove those books first.

`Role` is an enum so a user's role must be one of the supported values, `PATRON` or `LIBRARIAN`. New users default to `PATRON`. The optional `Review` model demonstrates relations from both a book and a user; the compound unique key allows one review per user per book.

One difference from a document database is that the relational model stores a genre once and links to it by an ID. In a document database, a book document might embed a genre name or a nested genre object. That can make reading one document convenient, but duplicated genre details can become inconsistent when they change.

## Prisma and NestJS

`api/src/prisma/prisma.service.ts` extends the generated `PrismaClient` and implements Nest's `OnModuleInit`. Nest calls `onModuleInit()` when it initializes the provider, and `$connect()` opens the database connection. The service is registered once in `PrismaModule` and made available to the rest of the app through dependency injection.

Prisma 7 uses the PostgreSQL driver adapter (`@prisma/adapter-pg`) at runtime. `prisma.config.ts` tells the Prisma CLI where the schema and migrations live and reads `DATABASE_URL` for CLI commands.

## Week 2: Controllers, DTOs, Services, Auth, and Guards

This week is split into two sittings. Work through Sitting 1 first, then do the database/auth setup before Sitting 2. The feature code is in `api/src/`; the Postman collection is `api/docs/postman_collection.json`.

### Before the two sittings: install and configure

Open a terminal in `api/` and run:

```sh
npm install
npx prisma generate
```

The required packages are in `api/package.json`. If adding them manually to a fresh copy, the assignment's install commands are:

```sh
npm install @nestjs/passport passport passport-jwt @nestjs/jwt bcrypt
npm install class-validator class-transformer
npm install -D @types/passport @types/passport-jwt @types/bcrypt
```

If `api/.env` already exists, keep it and add the missing lines below; do not overwrite your existing `DATABASE_URL`. If it does not exist yet, copy `api/.env.example` to `api/.env`. Add a private JWT secret and librarian credentials to `.env`. Generate a strong secret in the terminal with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste that output as the value of `JWT_SECRET` in `.env`. Set `LIBRARIAN_EMAIL`, `LIBRARIAN_NAME`, and a unique `LIBRARIAN_PASSWORD` of at least 12 characters. The password is for the seeded librarian account; it is not stored in the repository. Never commit `.env` or share its contents.

The schema adds a nullable `passwordHash` column to the existing `User` table so any earlier user rows remain migratable. Apply that change to your configured PostgreSQL database:

```sh
npx prisma migrate dev --name add-password-hash
npx prisma generate
npx prisma db seed
```

The seed still inserts or updates the four genres and twenty books, and now also inserts or updates one `LIBRARIAN` account. It hashes the librarian password with bcrypt. Rerunning the seed sets that account's password to the value currently in `.env`.

### Sitting 1: Catalog Controllers → DTOs → Services

Follow one HTTP request through these three layers:

1. **Controller** (`api/src/books/books.controller.ts`, `api/src/genres/genres.controller.ts`) maps URL + HTTP verb to a method, pulls out `@Param`, `@Query`, and `@Body`, then calls a service. It does not contain database queries.
2. **DTO** (`api/src/books/dto/`, `api/src/genres/dto/`) is a class that describes accepted request data. `class-validator` decorators such as `@IsISBN`, `@IsInt`, `@Min`, and `@IsString` become runtime checks.
3. **Service** (`api/src/books/books.service.ts`, `api/src/genres/genres.service.ts`) owns business rules and Prisma calls. It searches, filters, paginates, translates common database errors, and reports missing records with Nest exceptions.

`api/src/main.ts` installs `new ValidationPipe({ whitelist: true, transform: true })` globally. `transform: true` converts query-string numbers into numbers before validation; `whitelist: true` removes fields that the DTO does not declare. Invalid input returns HTTP 400 before the controller runs. ([Nest validation guide](https://docs.nestjs.com/techniques/validation))

Catalog routes:

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/books` | List books; supports `genreId`, `search`, `page`, `limit` | Public |
| GET | `/books/:id` | Get one book with its genre | Public |
| POST | `/books` | Create book | Librarian JWT |
| PATCH | `/books/:id` | Update book | Librarian JWT |
| DELETE | `/books/:id` | Delete book | Librarian JWT |
| GET | `/genres` | List genres and book counts | Public |
| GET | `/genres/:id` | Get one genre | Public |
| POST | `/genres` | Create genre | Librarian JWT |
| PATCH | `/genres/:id` | Update genre | Librarian JWT |
| DELETE | `/genres/:id` | Delete an unused genre | Librarian JWT |

Search/filter example:

```text
GET http://localhost:3000/books?genreId=1&search=ring&page=1&limit=10
```

`search` matches title or author without case sensitivity. The response includes a `data` array and a `pagination` object. `limit` can be from 1 to 100. A genre in use cannot be deleted; first update those books to use another genre.

### Sitting 2: Auth → JWT Strategy → Guards

The implementation is in `api/src/auth/`:

1. `POST /auth/register` validates the email, name, and password, hashes the password with bcrypt, saves a new `PATRON`, and returns a signed JWT. The route deliberately has no role input, so a public registration cannot create a librarian.
2. `POST /auth/login` looks up the email and compares the submitted password against the bcrypt hash. It returns the same unauthorized response for an unknown email and a wrong password.
3. `JwtStrategy` verifies the bearer token signature using `JWT_SECRET`, checks its expiration, then loads the current user and current role from PostgreSQL. Passport puts that safe user object on `request.user`.
4. `JwtAuthGuard` requires a valid token. `@Roles('LIBRARIAN')` adds route metadata, and `RolesGuard` checks that metadata against `request.user.role`. Protected write routes list `JwtAuthGuard` first, so the role guard receives an authenticated user. ([Nest Passport guide](https://docs.nestjs.com/recipes/passport))
5. `GET /users/profile` is the optional profile stretch task. It reads the authenticated user using `@Req()`.

Authentication routes:

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/auth/register` | Register a patron | Public |
| POST | `/auth/login` | Login and receive `access_token` | Public |
| GET | `/users/profile` | Return the current safe user profile | Any valid JWT |

Send the returned token on protected requests using this header:

```text
Authorization: Bearer <access_token>
```

### Manual walkthrough with Postman

1. Start Nest from `api/` with `npm run start:dev`.
2. In Postman, import `api/docs/postman_collection.json`.
3. Set the collection's `baseUrl` to `http://localhost:3000`, and set `librarianEmail` and `librarianPassword` to the same values used in `.env`.
4. Send `GET /genres` and `GET /books` first. These should work without a token.
5. Send **Login librarian**. It saves the returned token in the collection's `token` variable.
6. Use the saved token for the book/genre write requests and `GET /users/profile`. Set `genreId` and `bookId` to IDs returned by your API.
7. Try an invalid book body (for example, `totalCopies: 0`) and confirm it receives HTTP 400. Try a write request without a token (401), then log in as a registered patron and try a write request (403). A librarian token should allow the write.

The collection includes a request for each endpoint. Some requests change or delete data; for a delete walkthrough, use a disposable seeded/test record.

### Save and upload your Week 2 work

From the repository root, check changes before committing. Confirm `api/.env` is not listed:

```sh
git status --short
git add .
git status --short
git commit -m "Add catalog API and JWT authorization"
git push
```

If Git says there is no upstream branch, run `git push -u origin main` once.

## Week 3: React Library Catalog

The Vite React app lives in `client/`. It uses React Router for `/` and `/books/:id`, Axios for API calls, and responsive CSS for the catalog layout. `client/.env` sets the public API base URL to `http://localhost:3000`; this value is a URL, not a credential.

### Start the client

Keep the Nest API running in one terminal (`api/` → `npm run start:dev`). Open a **second** terminal at the repository root and run:

```sh
cd client
npm install
npm run dev
```

Open the Vite address printed in the terminal, usually `http://localhost:5173`. The API and Vite use separate ports; Nest's `app.enableCors()` allows the browser client to call the API.

### How the catalog is composed

- `client/src/main.jsx` wraps `<App />` in `<BrowserRouter>`, providing route context to links and `useParams()`.
- `client/src/App.jsx` maps `/` to `HomePage` and `/books/:id` to `BookDetail`.
- `client/src/pages/HomePage.jsx` owns the shared genre, debounced search, and page state. It composes `SearchBar`, `GenreFilter`, and `BookGrid`.
- `client/src/components/SearchBar.jsx` waits 400 ms after typing; its effect cleanup cancels the earlier timer when a new keypress arrives.
- `client/src/components/BookGrid.jsx` requests `/books` with `genreId`, `search`, `page`, and `limit`. The Nest API returns `{ data, pagination }`, so the component renders `response.data.data` and uses the pagination values for Previous/Next.
- `client/src/components/BookCard.jsx` renders each book and links to its detail route. The map uses the stable database ID as `key`.
- `client/src/pages/BookDetail.jsx` reads the dynamic `id` with `useParams()` and requests `/books/:id`.

Loading skeletons, retryable API errors, and no-results states are included. To point the client at a deployed backend later, change `VITE_API_URL` in `client/.env` and restart Vite.
