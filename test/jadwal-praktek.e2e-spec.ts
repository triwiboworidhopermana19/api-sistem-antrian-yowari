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
import { DokterModule } from '../src/modules/dokter';
import { genSaltSync, hashSync } from 'bcrypt';
import { useContainer } from 'class-validator';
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

  static testDate(
    date: string | Date,
    expectedHour: number,
    expectedMinute: number,
    expectedSecond: number,
  ): boolean {
    let dateTest: Date;

    if (typeof date === 'string') {
      dateTest = new Date(date);
    } else {
      dateTest = date;
    }

    if (dateTest.getHours() !== expectedHour) {
      return false;
    }

    if (dateTest.getMinutes() !== expectedMinute) {
      return false;
    }

    if (dateTest.getSeconds() !== expectedSecond) {
      return false;
    }

    return true;
  }
}

@Module({
  imports: [PrismaModule, DokterModule, JadwalPraktekModule],
})
class TestModule {}

describe('JadwalPraktekController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let dokterId: string;

  let jadwalPraktekId: string;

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

    dokterId = dokter.id;
  });

  afterAll(async () => {
    await prismaService.role.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.poliklinik.deleteMany();
    await prismaService.spesialis.deleteMany();
    await prismaService.dokter.deleteMany();
    await prismaService.jadwalPraktek.deleteMany();
    await app.close();
  });

  describe('POST (createJadwalPraktek)', () => {
    it('should create jadwal praktek and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
          hari: 'senin',
          dokterId,
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      jadwalPraktekId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('jamMulai');
      expect(response.body).toHaveProperty('jamSelesai');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('dokterId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(DateUtil.testDate(response.body.jamMulai, 8, 0, 0)).toEqual(true);
      expect(DateUtil.testDate(response.body.jamSelesai, 17, 0, 0)).toEqual(
        true,
      );
      expect(response.body.hari).toEqual('senin');
      expect(response.body.dokterId).toEqual(dokterId);
    });

    it('should not create jadwal praktek when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
          hari: 'invalidday',
          dokterId,
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: 'invalidhour',
          jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
          hari: 'kamis',
          dokterId,
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: 'invalidhour',
          hari: 'kamis',
          dokterId,
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
          hari: 'kamis',
          dokterId: 'invaliduuid',
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/jadwal-praktek')
        .send({
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
          hari: 'kamis',
          dokterId: uuidv4(),
          kuota: 40,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (jadwalPraktek)', () => {
    it('should find one jadwal praktek that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/jadwal-praktek/${jadwalPraktekId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('jamMulai');
      expect(response.body).toHaveProperty('jamSelesai');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('dokterId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPraktekId);
      expect(DateUtil.testDate(response.body.jamMulai, 8, 0, 0)).toEqual(true);
      expect(DateUtil.testDate(response.body.jamSelesai, 17, 0, 0)).toEqual(
        true,
      );
      expect(response.body.hari).toEqual('senin');
      expect(response.body.dokterId).toEqual(dokterId);
    });

    it('should not get one jadwal praktek and return 404 status code when jadwal praktek with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/jadwal-praktek/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one jadwal praktek and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/jadwal-praktek/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (jadwalPrakteks)', () => {
    it('should get list of jadwal praktek', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][hari]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/jadwal-praktek')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of jadwal praktek when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][hari]', 'desc');

      await request(app.getHttpServer())
        .get('/api/jadwal-praktek')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateJadwalPraktek)', () => {
    it('should update existing jadwal praktek and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/jadwal-praktek/${jadwalPraktekId}`)
        .send({
          hari: 'selasa',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('jamMulai');
      expect(response.body).toHaveProperty('jamSelesai');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('dokterId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPraktekId);
      expect(DateUtil.testDate(response.body.jamMulai, 8, 0, 0)).toEqual(true);
      expect(DateUtil.testDate(response.body.jamSelesai, 17, 0, 0)).toEqual(
        true,
      );
      expect(response.body.hari).not.toEqual('senin');
      expect(response.body.hari).toEqual('selasa');
      expect(response.body.dokterId).toEqual(dokterId);
    });

    it('shold not update jadwal praktek and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/jadwal-praktek/${randomString(36)}`)
        .send({
          hari: 'kamis',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteJadwalPraktek)', () => {
    it('should delete jadwal praktek and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/jadwal-praktek/${jadwalPraktekId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('jamMulai');
      expect(response.body).toHaveProperty('jamSelesai');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('dokterId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(jadwalPraktekId);
      expect(DateUtil.testDate(response.body.jamMulai, 8, 0, 0)).toEqual(true);
      expect(DateUtil.testDate(response.body.jamSelesai, 17, 0, 0)).toEqual(
        true,
      );
      expect(response.body.hari).toEqual('selasa');
      expect(response.body.dokterId).toEqual(dokterId);
    });

    it('should not delete jadwal praktek when jadwal praktek with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/jadwal-praktek/${jadwalPraktekId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/jadwal-praktek/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete jadwal praktek when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/jadwal-praktek/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
