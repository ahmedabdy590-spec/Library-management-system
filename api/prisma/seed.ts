import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is missing. Copy .env.example to .env and add your database URL.');
}

const librarianEmail = process.env.LIBRARIAN_EMAIL?.trim().toLowerCase();
const librarianPassword = process.env.LIBRARIAN_PASSWORD;
const librarianName = process.env.LIBRARIAN_NAME?.trim();

if (!librarianEmail || !librarianPassword || !librarianName) {
  throw new Error('Set LIBRARIAN_EMAIL, LIBRARIAN_NAME, and LIBRARIAN_PASSWORD in api/.env.');
}

const safeLibrarianEmail = librarianEmail;
const safeLibrarianPassword = librarianPassword;
const safeLibrarianName = librarianName;

if (safeLibrarianPassword.length < 12 || Buffer.byteLength(safeLibrarianPassword, 'utf8') > 72) {
  throw new Error('LIBRARIAN_PASSWORD must be at least 12 characters and no more than 72 UTF-8 bytes.');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const genres = [
  { name: 'Fantasy', slug: 'fantasy' },
  { name: 'Mystery', slug: 'mystery' },
  { name: 'Science Fiction', slug: 'science-fiction' },
  { name: 'Historical Fiction', slug: 'historical-fiction' },
];

// Each book is [title, author, ISBN, genre slug]. ISBN is the stable seed key.
const books = [
  ['The Hobbit', 'J.R.R. Tolkien', '9780547928227', 'fantasy'],
  ['A Wizard of Earthsea', 'Ursula K. Le Guin', '9780547773742', 'fantasy'],
  ['The Lion, the Witch and the Wardrobe', 'C.S. Lewis', '9780064471046', 'fantasy'],
  ['The Fellowship of the Ring', 'J.R.R. Tolkien', '9780547928210', 'fantasy'],
  ['The Name of the Wind', 'Patrick Rothfuss', '9780756404741', 'fantasy'],
  ['The Hound of the Baskervilles', 'Arthur Conan Doyle', '9780451528018', 'mystery'],
  ['Murder on the Orient Express', 'Agatha Christie', '9780062693662', 'mystery'],
  ['The Maltese Falcon', 'Dashiell Hammett', '9780752865345', 'mystery'],
  ['The Big Sleep', 'Raymond Chandler', '9780394758282', 'mystery'],
  ['The Murder of Roger Ackroyd', 'Agatha Christie', '9780062073563', 'mystery'],
  ['Dune', 'Frank Herbert', '9780441172719', 'science-fiction'],
  ['The Left Hand of Darkness', 'Ursula K. Le Guin', '9780441478125', 'science-fiction'],
  ['Fahrenheit 451', 'Ray Bradbury', '9781451673319', 'science-fiction'],
  ['The Martian', 'Andy Weir', '9780553418026', 'science-fiction'],
  ['Kindred', 'Octavia E. Butler', '9780807083697', 'science-fiction'],
  ['Pride and Prejudice', 'Jane Austen', '9780141439518', 'historical-fiction'],
  ['A Tale of Two Cities', 'Charles Dickens', '9780141439600', 'historical-fiction'],
  ['The Book Thief', 'Markus Zusak', '9780375842207', 'historical-fiction'],
  ['All the Light We Cannot See', 'Anthony Doerr', '9781501173219', 'historical-fiction'],
  ['The Nightingale', 'Kristin Hannah', '9781250080400', 'historical-fiction'],
] as const;

const spaces = [
  { name: 'Quiet Study Room', capacity: 1, description: 'A quiet room for individual study.' },
  { name: 'Window Desk', capacity: 1, description: 'A single desk with natural light.' },
  { name: 'Group Study Table', capacity: 4, description: 'A shared table for small study groups.' },
] as const;

async function main() {
  const genreIds = new Map<string, number>();

  for (const genre of genres) {
    const savedGenre = await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
    genreIds.set(genre.slug, savedGenre.id);
  }

  for (const [title, author, isbn, genreSlug] of books) {
    const genreId = genreIds.get(genreSlug);
    if (genreId === undefined) throw new Error(`Unknown genre slug: ${genreSlug}`);

    await prisma.book.upsert({
      where: { isbn },
      update: { title, author, genreId },
      create: { title, author, isbn, totalCopies: 3, availableCopies: 3, genreId },
    });
  }

  const passwordHash = await bcrypt.hash(safeLibrarianPassword, 12);
  await prisma.user.upsert({
    where: { email: safeLibrarianEmail },
    update: { name: safeLibrarianName, role: 'LIBRARIAN' },
    create: {
      email: safeLibrarianEmail,
      name: safeLibrarianName,
      passwordHash,
      role: 'LIBRARIAN',
    },
  });

  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: { capacity: space.capacity, description: space.description },
      create: space,
    });
  }

  console.log(`Seeded ${genres.length} genres, ${books.length} books, one librarian account, and ${spaces.length} study spaces.`);
}

main()
  .catch((error: unknown) => {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
