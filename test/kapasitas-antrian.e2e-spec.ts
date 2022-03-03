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
import { JadwalPraktekModule } from '../src/modules/jadwal-praktek';
import { KapasitasAntrianModule } from '../src/modules/kapasitas-antrian';
import { useContainer } from 'class-validator';
import { genSaltSync, hashSync } from 'bcrypt';
import { randomString } from '../src/common/functions';

class DateUtil {
  private static date = new Date();

  static setHour(hour: number) {
    this.date.setHours(hour);

    return this;
  }

  static setMinute(minute: number) {
    this.date.setMinutes(minute);

    return this;
  }

  static setSecond(second: number) {
    this.date.setSeconds(second);

    return this;
  }

  static getDate() {
    const result = this.date;

    this.date = new Date();

    return result;
  }
}

@Module({
  imports: [PrismaModule, JadwalPraktekModule, KapasitasAntrianModule],
})
class TestModule {}

describe('KapasitasAntrianController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let jadwalPraktekId: string;

  let kapasitasAntrianId: string;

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

    await app.init();

    const poliklinik = await prismaService.poliklinik.create({
      data: {
        nama: 'anak',
      },
    });

    const spesialis = await prismaService.spesialis.create({
      data: {
        kode: '001',
        nama: 'anak',
      },
    });

    const dokter = await prismaService.dokter.create({
      data: {
        poliklinik: {
          connect: {
            id: poliklinik.id,
          },
        },
        spesialis: {
          connect: {
            id: spesialis.id,
          },
        },
        user: {
          create: {
            username: '0987654321234567',
            password: hashSync('secret', genSaltSync(10)),
            role: {
              connectOrCreate: {
                create: {
                  namaRole: 'dokter',
                },
                where: {
                  namaRole: 'dokter',
                },
              },
            },
          },
        },
        agama: 'ISLAM',
        asal: 'jayapura',
        email: 'test@mail.com',
        golDarah: 'A',
        jenisKelamin: 'L',
        namaLengkap: 'example',
        noTelp: '081392515999',
        pendidikan: undefined,
        photo: 'https://picsum.photos/200',
        suku: 'jawa',
        tempatLahir: 'jayapura',
        tglLahir: new Date(1980, 7, 3),
      },
    });

    const jadwalPraktek = await prismaService.jadwalPraktek.create({
      data: {
        jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
        jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
        hari: 'senin',
        dokter: {
          connect: {
            id: dokter.id,
          },
        },
      },
    });

    jadwalPraktekId = jadwalPraktek.id;
  });

  afterAll(async () => {
    await prismaService.role.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.poliklinik.deleteMany();
    await prismaService.spesialis.deleteMany();
    await prismaService.dokter.deleteMany();
    await prismaService.jadwalPraktek.deleteMany();
    await prismaService.kapasitasAntrian.deleteMany();
    await app.close();
  });

  describe('createKapasitasAntrian', () => {
    it('should create kapasitas antrian and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/kapasitas-antrian')
        .send({
          kuota: 40,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      kapasitasAntrianId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kuota');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.kuota).toEqual(40);
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not create kapasitas antrian when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/kapasitas-antrian')
        .send({
          kuota: 40,
          jadwalPraktekId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/kapasitas-antrian')
        .send({
          kuota: 40,
          jadwalPraktekId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (kapasitasAntrian)', () => {
    it('should find one kapasitas antrian that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/kapasitas-antrian/${kapasitasAntrianId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kuota');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(kapasitasAntrianId);
      expect(response.body.kuota).toEqual(40);
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not get one kapasitas antrian and return 404 status code when kapasitas antrian with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/kapasitas-antrian/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not get one kapasitas antrian and return 400 status code', async () => {
      await request(app.getHttpServer())
        .get(`/api/kapasitas-antrian/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (kapasitasAntrians)', () => {
    it('should get list of kapasitas antrian', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][id]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/kapasitas-antrian')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of kapasitas antrian when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][id]', 'desc');

      await request(app.getHttpServer())
        .get('/api/kapasitas-antrian')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateKapasitasAntrian)', () => {
    it('should update existing kapasitas antrian and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/kapasitas-antrian/${kapasitasAntrianId}`)
        .send({
          kuota: 20,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kuota');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(kapasitasAntrianId);
      expect(response.body.kuota).not.toEqual(40);
      expect(response.body.kuota).toEqual(20);
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('shold not update kapasitas antrian and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/kapasitas-antrian/${randomString(36)}`)
        .send({
          kuota: 20,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteKapasitasAntrian)', () => {
    it('should delete kapasitas antrian and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/kapasitas-antrian/${kapasitasAntrianId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('kuota');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(kapasitasAntrianId);
      expect(response.body.kuota).toEqual(20);
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not delete kapasitas antrian when kapasitas antrian with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/kapasitas-antrian/${jadwalPraktekId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/kapasitas-antrian/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete kapasitas antrian when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/kapasitas-antrian/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
