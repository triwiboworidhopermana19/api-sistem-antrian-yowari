import {
  HttpStatus,
  INestApplication,
  Module,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { useContainer } from 'class-validator';
import { v4 as uuidv4 } from 'uuid';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { HasilPeriksaModule } from '../src/modules/hasil-periksa';
import { JadwalPraktekModule } from '../src/modules/jadwal-praktek';
import { KapasitasAntrianModule } from '../src/modules/kapasitas-antrian';
import { PasienModule } from '../src/modules/pasien';
import { PasienAnakModule } from '../src/modules/pasien-anak';
import { PasienAntrianModule } from '../src/modules/pasien-antrian';
import { UserModule } from '../src/modules/user';
import { hashSync, genSaltSync } from 'bcrypt';
import { randomString } from '../src/common/functions';
import { ResepObatModule } from '../src/modules/resep-obat';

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
    ResepObatModule,
  ],
})
class TestModule {}

describe('ResepObatController (e2e)', () => {
  let prismaService: PrismaService,
    app: INestApplication,
    hasilPeriksaId: string,
    resepObatId: string;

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

    const hasilPeriksa = await prismaService.hasilPeriksa.create({
      data: {
        catatanDokter: 'Istirahat yang cukup',
        pasienAntrian: {
          connect: {
            id: pasienAntrian.id,
          },
        },
      },
    });

    hasilPeriksaId = hasilPeriksa.id;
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
    await prismaService.resepObat.deleteMany();
    await app.close();
  });

  describe('POST (createResepObat)', () => {
    it('should create resep obat and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/resep-obat')
        .send({
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      resepObatId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('anjuran');
      expect(response.body).toHaveProperty('pemakaian');
      expect(response.body).toHaveProperty('hasilPeriksaId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.anjuran).toEqual(3);
      expect(response.body.pemakaian).toEqual(
        '2x sebelum makan dan 1x sesudah makan',
      );
      expect(response.body.hasilPeriksaId).toEqual(hasilPeriksaId);
    });

    it('should not create resep obat and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .post('/api/resep-obat')
        .send({
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId: 'invaliduuid',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/resep-obat')
        .send({
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/resep-obat')
        .send({
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (resepObat)', () => {
    it('should find one resep obat that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/resep-obat/${resepObatId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('hasilPeriksaId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(resepObatId);
      expect(response.body.anjuran).toEqual(3);
      expect(response.body.pemakaian).toEqual(
        '2x sebelum makan dan 1x sesudah makan',
      );
      expect(response.body.hasilPeriksaId).toEqual(hasilPeriksaId);
    });

    it('should not get one resep obat and return 404 status code when resep obat with given id was not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/resep-obat/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one resep obat and return 400 status code when the given parameter id was invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/resep-obat/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (resepObats)', () => {
    it('should get list of resep obat', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][id]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/resep-obat')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of resep obat when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][id]', 'desc');

      await request(app.getHttpServer())
        .get('/api/resep-obat')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updateResepObat)', () => {
    it('should update existing resep obat and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/resep-obat/${resepObatId}`)
        .send({
          anjuran: 2,
          pemakaian: '1x sebelum makan dan 1x sesudah makan',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('hasilPeriksaId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(resepObatId);
      expect(response.body.anjuran).not.toEqual(3);
      expect(response.body.pemakaian).not.toEqual(
        '2x sebelum makan dan 1x sesudah makan',
      );
      expect(response.body.anjuran).toEqual(2);
      expect(response.body.pemakaian).toEqual(
        '1x sebelum makan dan 1x sesudah makan',
      );
      expect(response.body.hasilPeriksaId).toEqual(hasilPeriksaId);
    });

    it('shold not update resep obat and return 400 status code when the given parameter id was invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/resep-obat/${randomString(36)}`)
        .send({
          nama: 'demam berdarah',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('shold not update resep obat and return 400 status code when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/resep-obat/${resepObatId}`)
        .send({
          hasilPeriksaId: 'invaliduuid',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .patch(`/api/resep-obat/${resepObatId}`)
        .send({
          hasilPeriksaId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .patch(`/api/resep-obat/${resepObatId}`)
        .send({
          hasilPeriksaId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('shold not update resep obat and return 404 status code when resep obat cannot be found with the given parameter id', async () => {
      await request(app.getHttpServer())
        .patch(`/api/resep-obat/${uuidv4()}`)
        .send({
          nama: 'demam berdarah',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('DELETE (deleteResepObat)', () => {
    it('should delete resep obat and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/resep-obat/${resepObatId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nama');
      expect(response.body).toHaveProperty('hasilPeriksaId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(resepObatId);
      expect(response.body.anjuran).toEqual(2);
      expect(response.body.pemakaian).toEqual(
        '1x sebelum makan dan 1x sesudah makan',
      );
      expect(response.body.hasilPeriksaId).toEqual(hasilPeriksaId);
    });

    it('should not delete resep obat when resep obat with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/resep-obat/${resepObatId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/diagnosa/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete resep obat when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/resep-obat/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
