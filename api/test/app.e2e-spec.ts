import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    // This e2e suite verifies HTTP routing and guards without a real database.
    process.env.JWT_SECRET ??= 'e2e-only-secret-value-at-least-32-chars';
    const { AppModule } = await import('./../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  }, 60_000);

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('rejects librarian book-management requests without a JWT', () => {
    return request(app.getHttpServer()).post('/books').send({}).expect(401);
  });

  afterAll(async () => {
    if (app) await app.close();
  });
});
