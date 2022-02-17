import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { v4 as uuidv4 } from 'uuid';
import { randomString } from '../src/common/functions';
import { PoliklinikModule } from '../src/modules/poliklinik';

describe('SpesialisController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let poliklinikId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, PoliklinikModule],
    }).compile();

    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        forbidUnknownValues: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await prismaService.poliklinik.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createPoliklinik)', () => {
    it('should create poliklinik and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/poliklinik')
        .send({
          nama: 'anak',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      poliklinikId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.nama).toEqual('anak');
    });

    it('should not create poliklinik when poliklinik already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/poliklinik')
        .send({
          nama: 'anak',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create poliklinik when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/poliklinik')
        .send({
          nama: randomString(260),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/poliklinik')
        .send({
          nama: '',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (poliklinik)', () => {
    it('should get one poliklinik match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/poliklinik/${poliklinikId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(poliklinikId);
      expect(response.body.nama).toEqual('anak');
    });

    it('should not get one poliklinik anak and return 404 status code when poliklinik with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/poliklinik/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one poliklinik anak and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/poliklinik/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (polikliniks)', () => {
    it('should get list of poliklinik', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][nama]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/poliklinik')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of poliklinik when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][nama]', 'desc');

      await request(app.getHttpServer())
        .get('/api/poliklinik')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updatePoliklinik)', () => {
    it('should update existing poliklinik and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/poliklinik/${poliklinikId}`)
        .send({
          nama: 'kebidanan',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(poliklinikId);
      expect(response.body.nama).not.toEqual('anak');
      expect(response.body.nama).toEqual('kebidanan');
    });

    it('should not update when the poliklinik name already exist', async () => {
      await prismaService.poliklinik.create({
        data: {
          nama: 'anak',
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/poliklinik/${poliklinikId}`)
        .send({
          nama: 'anak',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not update when poliklinik with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/poliklinik/${uuidv4()}`)
        .send({
          nama: 'bedah umum',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not update poliklinik and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/poliklinik/${randomString(36)}`)
        .send({
          nama: 'bedah umum',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deletePoliklinik)', () => {
    it('should delete poliklinik and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/poliklinik/${poliklinikId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(poliklinikId);
      expect(response.body.nama).toEqual('kebidanan');
    });

    it('should not delete poliklinik when poliklinik with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/poliklinik/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete poliklinik when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/poliklinik/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
