# Capstone demo walkthrough (about 6 minutes)

Use the deployed app and keep `.env` files, passwords, JWTs, and database connection strings off-screen.

## 0:00–0:40 — Purpose

“OpenShelf helps patrons discover books, keep a personal reading list, request books, and reserve study spaces. It supports UN Sustainable Development Goal 4, Quality Education, by making reading resources and study time easier to access.”

Open the [live catalog](https://library-management-system-inky-six.vercel.app/).

## 0:40–1:40 — Browse the catalog

- Show the catalog loading books from the API.
- Search by a title or author and choose a genre filter.
- Open a book card and point out the genre, ISBN, and available-copy count.

## 1:40–2:30 — Reading list and account

- Add the book to the reading list and show the count in the navigation.
- Sign in as a patron (or create a demo patron account before the presentation).
- Open the reading list and submit a borrow request; explain that it awaits librarian approval.

## 2:30–3:30 — Study-space booking

- Open **Book a space**, choose a space and future time, and submit.
- Submit the same space and time again to show the backend rejects an overlap.
- Explain that the server checks conflicts inside a database transaction, so the browser alone cannot bypass the rule.

## 3:30–4:40 — Data model and security

- Explain the `Book` → `Genre` foreign key: one genre row can be referenced by many books.
- Explain that borrow requests store a title/author snapshot so historical requests retain the book details used when they were submitted.
- Describe JWT authentication and the librarian role guard on catalog-management and request-management routes.

## 4:40–5:40 — Tests and deployment

- From `api/`, show `npm test` passing for the fine-calculation, borrow-request, and booking-conflict rules.
- Mention the e2e check for protected librarian routes and show the API/client deployments recorded in `DEPLOYMENT.md`.

## 5:40–6:00 — Close

“The app combines a searchable catalog with authenticated borrowing and study-space workflows, backed by PostgreSQL constraints and server-side rules.”
