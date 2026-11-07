# Library Management System

A small NestJS API backed by PostgreSQL and Prisma. The database schema models library users, genres, books, and optional reviews.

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
