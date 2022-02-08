import {
  HttpStatus,
  INestApplication,
  Module,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { useContainer } from 'class-validator';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { KampungModule } from '../src/modules/kampung';
import { randomString } from '../src/common/functions';
import { v4 as uuidv4 } from 'uuid';
import { DistrikModule } from '../src/modules/distrik';

@Module({
  imports: [PrismaModule, KampungModule, DistrikModule],
})
class TestModule {}

describe('KampungController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let distrikId: string;

  let kampungId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestModule],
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

    useContainer(app.select(TestModule), { fallbackOnErrors: true });

    const distrik = await prismaService.distrik.create({
      data: {
        nama: 'demta',
      },
    });

    distrikId = distrik.id;

    await app.init();
  });

  afterAll(async () => {
    await prismaService.distrik.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createKampung)', () => {
    it('should create kampung and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/kampung')
        .send({
          nama: 'yahim',
          rt: '003',
          rw: '002',
          distrikId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('rt');
      expect(response.body).toHaveProperty('rw');
      expect(response.body).toHaveProperty('distrikId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.nama).toEqual('yahim');
      expect(response.body.rt).toEqual('003');
      expect(response.body.rw).toEqual('002');
      expect(response.body.distrikId).toEqual(distrikId);

      kampungId = response.body.id;
    });

    it('should not create kampung when kampung already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/kampung')
        .send({
          nama: 'yahim',
          rt: '003',
          rw: '002',
          distrikId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create kampung when the given data was invalid an return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/kampung')
        .send({
          nama: 'yahim',
          rt: '003',
          rw: '002',
          distrikId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/kampung')
        .send({
          nama: randomString(260),
          rt: '003',
          rw: '002',
          distrikId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (kampung)', () => {
    it('should get one kampung match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/kampung/${kampungId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('rt');
      expect(response.body).toHaveProperty('rw');
      expect(response.body).toHaveProperty('distrikId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(kampungId);
      expect(response.body.nama).toEqual('yahim');
      expect(response.body.rt).toEqual('003');
      expect(response.body.rw).toEqual('002');
      expect(response.body.distrikId).toEqual(distrikId);
    });

    it('should not get one kampung and return 404 status code when kampung with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/kampung/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one kampung and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/kampung/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (kampungs)', () => {
    it('should get list of kampung', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][nama]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/kampung')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of kampung when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][nama]', 'desc');

      await request(app.getHttpServer())
        .get('/api/kampung')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('PATCH (updateKampung)', () => {
    it('should update existing kampung and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/kampung/${kampungId}`)
        .send({
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrikId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('rt');
      expect(response.body).toHaveProperty('rw');
      expect(response.body).toHaveProperty('distrikId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(kampungId);
      expect(response.body.nama).not.toEqual('yahim');
      expect(response.body.rt).not.toEqual('003');
      expect(response.body.rw).not.toEqual('002');
      expect(response.body.nama).toEqual('sereh');
      expect(response.body.rt).toEqual('001');
      expect(response.body.rw).toEqual('005');
      expect(response.body.distrikId).toEqual(distrikId);
    });

    it('should not update when the kampung when kampung name already exist in database', async () => {
      await prismaService.kampung.create({
        data: {
          nama: 'ifar besar',
          rt: '003',
          rw: '002',
          distrikId,
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/kampung/${kampungId}`)
        .send({
          nama: 'ifar besar',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when kampung with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/kampung/${uuidv4()}`)
        .send({
          nama: 'ifale',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update kampung and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/kampung/${randomString(36)}`)
        .send({
          nama: 'ifale',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should not update kampung and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/kampung/${randomString(36)}`)
        .send({
          nama: randomString(260),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .patch(`/api/kampung/${randomString(36)}`)
        .send({
          nama: 'ifale',
          distrikId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteKampung)', () => {
    it('should delete kampung and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/kampung/${kampungId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('rt');
      expect(response.body).toHaveProperty('rw');
      expect(response.body).toHaveProperty('distrikId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(kampungId);
      expect(response.body.nama).toEqual('sereh');
      expect(response.body.rt).toEqual('001');
      expect(response.body.rw).toEqual('005');
      expect(response.body.distrikId).toEqual(distrikId);
    });

    it('should not delete kampung when kampung with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/kampung/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete kampung when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/kampung/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });
});
