import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { useContainer } from 'class-validator';
import { DistrikModule } from '../src/modules/distrik';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { randomString } from '../src/common/functions';
import { v4 as uuidv4 } from 'uuid';

describe('DistrikController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let distrikId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, DistrikModule],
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

    useContainer(app.select(DistrikModule), { fallbackOnErrors: true });

    await app.init();
  });

  afterAll(async () => {
    await prismaService.distrik.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createDistrik)', () => {
    it('should create distrik and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/distrik')
        .send({
          nama: 'demta',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.nama).toEqual('demta');

      distrikId = response.body.id;
    });

    it('should not create distrik when distrik already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/distrik')
        .send({
          nama: 'demta',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create distrik when the given data was invalid an return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/distrik')
        .send({})
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/distrik')
        .send({
          nama: randomString(260),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (distrik)', () => {
    it('should get one distrik match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/distrik/${distrikId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(distrikId);
      expect(response.body.nama).toEqual('demta');
    });

    it('should not get one distrik and return 404 status code when distrik with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/distrik/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one distrik and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/distrik/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (distriks)', () => {
    it('should get list of distrik', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][nama]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/distrik')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of distrik when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][nama]', 'desc');

      await request(app.getHttpServer())
        .get('/api/distrik')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('PATCH (updateDistrik)', () => {
    it('should update existing distrik and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/distrik/${distrikId}`)
        .send({
          nama: 'yokali',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.nama).not.toEqual('demta');
      expect(response.body.nama).toEqual('yokali');
      expect(response.body.id).toEqual(distrikId);
    });

    it('should not update when the distrik when distrik name already exist in database', async () => {
      await prismaService.distrik.create({
        data: {
          nama: 'demta',
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/distrik/${distrikId}`)
        .send({
          nama: 'demta',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when distrik with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/distrik/${uuidv4()}`)
        .send({
          nama: 'waibu',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update distrik and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/distrik/${randomString(36)}`)
        .send({
          nama: 'waibu',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should not update distrik and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/distrik/${randomString(36)}`)
        .send({
          nama: randomString(260),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteDistrik)', () => {
    it('should delete distrik and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/distrik/${distrikId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.nama).toEqual('yokali');
      expect(response.body.id).toEqual(distrikId);
    });

    it('should not delete distrik when distrik with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/distrik/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete distrik when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/distrik/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });
});
