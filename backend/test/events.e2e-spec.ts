import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * Tests d'integration (Supertest) sur les endpoints HTTP.
 * On utilise une base MongoDB EN MEMOIRE (mongodb-memory-server),
 * donc aucun conteneur Docker n'est requis pour lancer ces tests.
 */
describe('Events (e2e)', () => {
  let app: INestApplication;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri('billetterie-test');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    // Meme configuration de validation que dans main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  const validEvent = {
    title: 'Concert Test',
    description: 'desc',
    category: 'concert',
    location: 'Casa',
    startDate: '2026-06-01T20:00:00.000Z',
    endDate: '2026-06-01T23:00:00.000Z',
    ticketCategories: [{ name: 'VIP', price: 100, capacity: 10 }],
  };

  it('POST /events refuse des donnees invalides (400)', () => {
    return request(app.getHttpServer())
      .post('/events')
      .send({ title: '' }) // champs requis manquants
      .expect(400);
  });

  it('POST /events cree un evenement valide (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/events')
      .send(validEvent)
      .expect(201);

    expect(res.body._id).toBeDefined();
    expect(res.body.ticketCategories[0].remaining).toBe(10);
  });

  it('GET /events/:id renvoie 400 pour un id mal forme', () => {
    return request(app.getHttpServer()).get('/events/not-an-id').expect(400);
  });

  it('GET /events/:id renvoie 404 pour un evenement absent', () => {
    return request(app.getHttpServer())
      .get('/events/665f1b2c3d4e5f6a7b8c9d0e')
      .expect(404);
  });
});
