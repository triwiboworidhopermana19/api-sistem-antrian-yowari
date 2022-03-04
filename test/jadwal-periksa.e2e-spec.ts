import { Test, TestingModule } from '@nestjs/testing';
import {
  HttpStatus,
  INestApplication,
  Module,
  ValidationPipe,
} from '@nestjs/common';
import * as request from 'supertest';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { v4 as uuidv4 } from 'uuid';
import { JadwalPeriksaModule } from '../src/modules/jadwal-periksa';
import { useContainer } from 'class-validator';
import * as moment from 'moment-timezone';
import { randomString } from '../src/common/functions';

function storeCorrectDate(date) {
  return new Date(
    Date.parse(date.toUTCString()) - date.getTimezoneOffset() * 60000,
  );
}

describe('JadwalPeriksaController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let jadwalPeriksaId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, JadwalPeriksaModule],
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

    useContainer(app.select(JadwalPeriksaModule), { fallbackOnErrors: true });

    await app.init();
  });

  afterAll(async () => {
    await prismaService.jadwalPeriksa.deleteMany();
    await app.close();
  });

  describe('POST (createJadwalPeriksa)', () => {
    it('should create jadwal periksa and return 201 status code', async () => {
      const tgl = storeCorrectDate(
        moment('2022-03-04').tz('Asia/Jakarta').toDate(),
      );
      const response = await request(app.getHttpServer())
        .post('/api/jadwal-periksa')
        .send({
          hari: "jum'at",
          tgl,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      jadwalPeriksaId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.hari).toEqual("jum'at");
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-04',
      );
    });

    it('should not create jadwal periksa when the given data was invalid and return 400 status code', async () => {
      const tgl = storeCorrectDate(
        moment('2022-03-04').tz('Asia/Jakarta').toDate(),
      );

      await request(app.getHttpServer())
        .post('/api/jadwal-periksa')
        .send({
          hari: 'invalidHari',
          tgl,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/jadwal-periksa')
        .send({
          hari: "jum'at",
          tgl: 'invalidTgl',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (jadwalPeriksa)', () => {
    it('should find one jadwal periksa that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/jadwal-periksa/${jadwalPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPeriksaId);
      expect(response.body.hari).toEqual("jum'at");
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-04',
      );
    });

    it('should not get one jadwal periksa and return 404 status code when jadwal periksa with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/jadwal-perika/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not get one jadwal periksa and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/jadwal-periksa/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (jadwalPeriksas)', () => {
    it('should get list of jadwal periksa', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][hari]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/jadwal-periksa')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of jadwal periksa when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][hari]', 'desc');

      await request(app.getHttpServer())
        .get('/api/jadwal-periksa')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateJadwalPeriksa)', () => {
    const tgl = storeCorrectDate(
      moment('2022-03-05').tz('Asia/Jakarta').toDate(),
    );

    it('should update existing jadwal periksa and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/jadwal-periksa/${jadwalPeriksaId}`)
        .send({
          hari: 'sabtu',
          tgl,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPeriksaId);
      expect(response.body.hari).not.toEqual("jum'at");
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).not.toEqual(
        '2022-03-04',
      );
      expect(response.body.hari).toEqual('sabtu');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-05',
      );
    });

    it('shold not update jadwal periksa and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/jadwal-periksa/${randomString(36)}`)
        .send({
          hari: 'kamis',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteJadwalPeriksa)', () => {
    it('should delete jadwal periksa and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/jadwal-periksa/${jadwalPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPeriksaId);
      expect(response.body.hari).toEqual('sabtu');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-05',
      );
    });

    it('should not delete jadwal periksa when jadwal periksa with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/jadwal-periksa/${jadwalPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/jadwal-periksa/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete jadwal periksa when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/jadwal-periksa/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
