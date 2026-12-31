import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('DestinasiController (e2e) — Bab 5 keamanan API', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /destinasi harus mengembalikan status 200 dan array (publik)', () => {
    return request(app.getHttpServer())
      .get('/destinasi')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });

  it('POST /destinasi tanpa token harus ditolak (401)', () => {
    return request(app.getHttpServer())
      .post('/destinasi')
      .send({ nama: 'Bukit Merese', kategori: 'Pantai', hargaTiket: 10000 })
      .expect(401);
  });

  it('PATCH /destinasi/1 tanpa token harus ditolak (401)', () => {
    return request(app.getHttpServer())
      .patch('/destinasi/1')
      .send({ hargaTiket: 12000 })
      .expect(401);
  });

  it('DELETE /destinasi/1 tanpa token harus ditolak (401)', () => {
    return request(app.getHttpServer()).delete('/destinasi/1').expect(401);
  });

  it('POST /destinasi dengan token wisatawan harus ditolak (403)', async () => {
    const email = `wisatawan_e2e_${Date.now()}@example.com`;
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ nama: 'Wisatawan E2E', email, password: 'rahasia123' })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'rahasia123' })
      .expect(200);

    const token: string = login.body.access_token;
    expect(typeof token).toBe('string');

    return request(app.getHttpServer())
      .post('/destinasi')
      .set('Authorization', `Bearer ${token}`)
      .send({ nama: 'Bukit Merese', kategori: 'Pantai', hargaTiket: 10000 })
      .expect(403);
  });

  it('POST /destinasi dengan token admin harus berhasil (201)', async () => {
    const email = `admin_e2e_${Date.now()}@example.com`;
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ nama: 'Admin E2E', email, password: 'rahasia123', role: 'admin' })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'rahasia123' })
      .expect(200);

    const token: string = login.body.access_token;

    const created = await request(app.getHttpServer())
      .post('/destinasi')
      .set('Authorization', `Bearer ${token}`)
      .send({ nama: `Destinasi E2E ${Date.now()}`, kategori: 'Pantai', hargaTiket: 10000 })
      .expect(201);

    // bersihkan data uji
    await request(app.getHttpServer())
      .delete(`/destinasi/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
