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
import { PasienAntrianModule } from '../src/modules/pasien-antrian/pasien-antrian.module';
import { HasilPeriksaModule } from '../src/modules/hasil-periksa/hasil-periksa.module';
import { JadwalPraktekModule } from '../src/modules/jadwal-praktek';
import { KapasitasAntrianModule } from '../src/modules/kapasitas-antrian';
import { PasienModule } from '../src/modules/pasien';
import { PasienAnakModule } from '../src/modules/pasien-anak';
import { UserModule } from '../src/modules/user';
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
  imports: [
    PrismaModule,
    UserModule,
    JadwalPraktekModule,
    KapasitasAntrianModule,
    PasienModule,
    PasienAnakModule,
    PasienAntrianModule,
    HasilPeriksaModule,
  ],
})
class TestModule {}

describe('HasilPeriksaController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let pasienAntrianId: string;

  let hasilPeriksaId: string;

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

    const pasien = await prismaService.pasien.create({
      data: {
        nik: '1234567890987654',
        namaLengkap: 'example',
        tempatLahir: 'jayapura',
        tglLahir: new Date(1998, 9, 19),
        jenisKelamin: 'L',
        agama: 'ISLAM',
        golDarah: 'A',
        email: 'example@mail.com',
        asal: 'jayapura',
        suku: 'jawa',
        pendidikan: 'S1',
        photo: 'https://picsum.photos/200',
        namaAyah: 'example',
        namaIbu: 'example',
        noTelp: '081392515999',
        user: {
          create: {
            username: '1234567890987654',
            password: hashSync('081392515999', genSaltSync(10)),
            role: {
              connectOrCreate: {
                create: {
                  namaRole: 'pasien',
                },
                where: {
                  namaRole: 'pasien',
                },
              },
            },
          },
        },
      },
    });

    await prismaService.kapasitasAntrian.create({
      data: {
        kuota: 40,
        jadwalPraktek: {
          connect: {
            id: jadwalPraktek.id,
          },
        },
      },
    });

    const pasienAntrian = await prismaService.pasienAntrian.create({
      data: {
        nomorUrut: 1,
        status: 'BP',
        hari: 'senin',
        tgl: new Date('2022-03-07'),
        pasien: {
          connect: {
            id: pasien.id,
          },
        },
        jadwalPraktek: {
          connect: {
            id: jadwalPraktek.id,
          },
        },
      },
    });

    pasienAntrianId = pasienAntrian.id;
  });

  afterAll(async () => {
    await prismaService.role.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.poliklinik.deleteMany();
    await prismaService.spesialis.deleteMany();
    await prismaService.dokter.deleteMany();
    await prismaService.jadwalPraktek.deleteMany();
    await prismaService.kapasitasAntrian.deleteMany();
    await prismaService.pasien.deleteMany();
    await prismaService.pasienAnak.deleteMany();
    await prismaService.pasienAntrian.deleteMany();
    await prismaService.hasilPeriksa.deleteMany();
    await app.close();
  });

  describe('POST (createHasilPeriksa)', () => {
    it('should create hasil periksa and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/hasil-periksa')
        .send({
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrianId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      hasilPeriksaId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('catatanDokter');
      expect(response.body).toHaveProperty('pasienAntrianId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.catatanDokter).toEqual('Istirahat yang cukup');
      expect(response.body.pasienAntrianId).toEqual(pasienAntrianId);
    });

    it('should not create hasil periksa and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .post('/api/hasil-periksa')
        .send({
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrianId: 'invaliduuid',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/hasil-periksa')
        .send({
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrianId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/hasil-periksa')
        .send({
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrianId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (hasilPeriksa)', () => {
    it('should find one hasil periksa that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/hasil-periksa/${hasilPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('catatanDokter');
      expect(response.body).toHaveProperty('pasienAntrianId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(hasilPeriksaId);
      expect(response.body.catatanDokter).toEqual('Istirahat yang cukup');
      expect(response.body.pasienAntrianId).toEqual(pasienAntrianId);
    });

    it('should not get one hasil periksa and return 404 status code when hasil periksa with given id was not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/hasil-periksa/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one hasil periksa and return 400 status code when the given parameter id was invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/hasil-periksa/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (hasilPeriksas)', () => {
    it('should get list of hasil periksa', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][id]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/hasil-periksa')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of hasil periksa when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][id]', 'desc');

      await request(app.getHttpServer())
        .get('/api/hasil-periksa')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateJadwalPraktek)', () => {
    it('should update existing hasil periksa and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${hasilPeriksaId}`)
        .send({
          catatanDokter: 'Minum air putih yang cukup',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('catatanDokter');
      expect(response.body).toHaveProperty('pasienAntrianId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(hasilPeriksaId);
      expect(response.body.catatanDokter).not.toEqual('Istirahat yang cukup');
      expect(response.body.catatanDokter).toEqual('Minum air putih yang cukup');
      expect(response.body.pasienAntrianId).toEqual(pasienAntrianId);
    });

    it('shold not update hasil periksa and return 400 status code when the given parameter id was invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${randomString(36)}`)
        .send({
          catatanDokter: 'Minum air putih yang cukup',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('shold not update hasil periksa and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${hasilPeriksaId}`)
        .send({
          pasienAntrianId: 'invaliduuid',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${hasilPeriksaId}`)
        .send({
          pasienAntrianId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${hasilPeriksaId}`)
        .send({
          pasienAntrianId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('shold not update hasil periksa and return 404 status code when hasil periksa cannot be found with the given parameter id', async () => {
      await request(app.getHttpServer())
        .patch(`/api/hasil-periksa/${uuidv4()}`)
        .send({
          catatanDokter: 'Minum air putih yang cukup',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('DELETE (deleteHasilPeriksa)', () => {
    it('should delete hasil periksa and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/hasil-periksa/${hasilPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('catatanDokter');
      expect(response.body).toHaveProperty('pasienAntrianId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(hasilPeriksaId);
      expect(response.body.catatanDokter).toEqual('Minum air putih yang cukup');
      expect(response.body.pasienAntrianId).toEqual(pasienAntrianId);
    });

    it('should not delete hasil periksa when hasil periksa with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/hasil-periksa/${hasilPeriksaId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/hasil-periksa/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete hasil periksa when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/hasil-periksa/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
