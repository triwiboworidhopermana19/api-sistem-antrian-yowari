import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { v4 as uuidv4 } from 'uuid';
import { randomString } from '../src/common/functions';
import { SpesialisModule } from '../src/modules/spesialis';

describe('SpesialisController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let spesialisId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, SpesialisModule],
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
    await prismaService.spesialis.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createSpecialist)', () => {
    it('should create specialist and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/spesialis')
        .send({
          kode: '001',
          nama: 'saraf',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      spesialisId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kode');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.kode).toEqual('001');
      expect(response.body.nama).toEqual('saraf');
    });

    it('should not create specialist when specialist already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/spesialis')
        .send({
          kode: '001',
          nama: 'saraf',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create spesialis when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/spesialis')
        .send({
          kode: randomString(11),
          nama: 'saraf',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/spesialis')
        .send({
          kode: '002',
          nama: randomString(260),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (specialist)', () => {
    it('should get one specialist match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/spesialis/${spesialisId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kode');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(spesialisId);
      expect(response.body.kode).toEqual('001');
      expect(response.body.nama).toEqual('saraf');
    });

    it('should not get one specialist anak and return 404 status code when specialist with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/spesialis/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one specialist anak and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/spesialis/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (specialists', () => {
    it('should get list of specialist', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][nama]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/spesialis')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of specialist when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][namaLengkap]', 'desc');

      await request(app.getHttpServer())
        .get('/api/spesialis')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateSpecialist)', () => {
    it('should update existing specialist and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/spesialis/${spesialisId}`)
        .send({
          nama: 'anak',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kode');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(spesialisId);
      expect(response.body.kode).toEqual('001');
      expect(response.body.nama).not.toEqual('saraf');
      expect(response.body.nama).toEqual('anak');
    });

    it('should not update when the spesialis with code or name already exist', async () => {
      await prismaService.spesialis.create({
        data: {
          kode: '002',
          nama: 'saraf',
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/spesialis/${spesialisId}`)
        .send({
          kode: '002',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);

      await request(app.getHttpServer())
        .patch(`/api/spesialis/${spesialisId}`)
        .send({
          nama: 'saraf',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not update when specialist with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/spesialis/${uuidv4()}`)
        .send({
          nama: 'bedah',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not update specialist and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/spesialis/${randomString(36)}`)
        .send({
          nama: 'bedah',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteSpecialist)', () => {
    it('should delete specialist and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/spesialis/${spesialisId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kode');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(spesialisId);
      expect(response.body.kode).toEqual('001');
      expect(response.body.nama).toEqual('anak');
    });

    it('should not delete specialis when specialis with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/spesialis/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete specialis when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/spesialis/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
