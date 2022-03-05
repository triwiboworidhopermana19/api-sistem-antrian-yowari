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
import { KapasitasAntrianModule } from '../src/modules/kapasitas-antrian';
import { JadwalPraktekModule } from '../src/modules/jadwal-praktek';
import { PasienModule } from '../src/modules/pasien';
import { PasienAnakModule } from '../src/modules/pasien-anak';
import { useContainer } from 'class-validator';
import { hashSync, genSaltSync } from 'bcrypt';
import * as moment from 'moment';
import { UserModule } from '../src/modules/user';
import { PasienAntrianModule } from '../src/modules/pasien-antrian/pasien-antrian.module';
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
    JadwalPraktekModule,
    KapasitasAntrianModule,
    UserModule,
    PasienModule,
    PasienAnakModule,
    PasienAntrianModule,
  ],
})
class TestModule {}

describe('PasienAntrianController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let jadwalPraktekId: string;

  let pasienId: string;

  let pasienAnakId: string;

  const kuotaAntrian = 40;

  let pasienAntrianId: string;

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

    pasienId = pasien.id;

    const pasienAnak = await prismaService.pasienAnak.create({
      data: {
        nik: '1122334455667788',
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
        namaWali: 'example',
        noTelp: '081392515991',
        user: {
          create: {
            username: '1122334455667788',
            password: hashSync('081392515991', genSaltSync(10)),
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

    pasienAnakId = pasienAnak.id;

    await prismaService.kapasitasAntrian.create({
      data: {
        kuota: kuotaAntrian,
        jadwalPraktek: {
          connect: {
            id: jadwalPraktekId,
          },
        },
      },
    });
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
    await app.close();
  });

  describe('POST (createPasienAntrian)', () => {
    it('should create pasien antrian and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: '2022-03-07',
          pasienId,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      pasienAntrianId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nomorUrut');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('pasienId');
      expect(response.body).toHaveProperty('pasienAnakId');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.nomorUrut).toEqual(1);
      expect(response.body.status).toEqual('BP');
      expect(response.body.hari).toEqual('senin');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-07',
      );
      expect(response.body.pasienId).toEqual(pasienId);
      expect(response.body.pasienAnakId).toBeNull();
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not create pasien antrian when nomor urut already taken', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: '2022-03-07',
          pasienAnakId,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create pasien antrian when the given data was invalid', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'SS',
          hari: 'senin',
          tgl: '2022-03-07',
          pasienAnakId,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'invalidday',
          tgl: '2022-03-07',
          pasienAnakId,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: 'invaliddate',
          pasienAnakId,
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: '2022-03-07',
          pasienAnakId: uuidv4(),
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien-antrian')
        .send({
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: '2022-03-07',
          pasienAnakId,
          jadwalPraktekId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('POST (generateNomorUrut)', () => {
    it('should generate nomor urut and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/pasien-antrian/generate-nomor-urut')
        .send({
          jadwalPraktekId,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).toEqual(
        Array(kuotaAntrian)
          .fill(1)
          .map((_, i) => i + 1),
      );
    });

    it('should not generate nomor urut when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien-antrian/generate-nomor-urut')
        .send({
          jadwalPraktekId: 'invaliduuid',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should not generate nomor urut when the given data cannot be found in database', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien-antrian/generate-nomor-urut')
        .send({
          jadwalPraktekId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('GET (pasienAntrian)', () => {
    it('should get one pasien antrian based on the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/pasien-antrian/${pasienAntrianId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nomorUrut');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('pasienId');
      expect(response.body).toHaveProperty('pasienAnakId');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(pasienAntrianId);
      expect(response.body.nomorUrut).toEqual(1);
      expect(response.body.status).toEqual('BP');
      expect(response.body.hari).toEqual('senin');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-07',
      );
      expect(response.body.pasienId).toEqual(pasienId);
      expect(response.body.pasienAnakId).toBeNull();
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not get one pasien antrian and return 404 status code when pasien antrian with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/pasien-antrian/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not get one pasien antrian and return 400 status code', async () => {
      await request(app.getHttpServer())
        .get(`/api/kapasitas-antrian/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (pasienAntrians)', () => {
    it('should get list of pasien antrian', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][nomorUrut]', 'asc');

      const response = await request(app.getHttpServer())
        .get('/api/pasien-antrian')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of pasien antrian when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][nomorUrut]', 'asc');

      await request(app.getHttpServer())
        .get('/api/pasien-antrian')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH (updatePasienAntrian)', () => {
    it('should update existing pasien antrian and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/pasien-antrian/${pasienAntrianId}`)
        .send({
          nomorUrut: 2,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nomorUrut');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('pasienId');
      expect(response.body).toHaveProperty('pasienAnakId');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(pasienAntrianId);
      expect(response.body.nomorUrut).not.toEqual(1);
      expect(response.body.nomorUrut).toEqual(2);
      expect(response.body.status).toEqual('BP');
      expect(response.body.hari).toEqual('senin');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-07',
      );
      expect(response.body.pasienId).toEqual(pasienId);
      expect(response.body.pasienAnakId).toBeNull();
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not update kapasitas antrian when nomor urut already taken and return 422 status code', async () => {
      await prismaService.pasienAntrian.create({
        data: {
          nomorUrut: 1,
          status: 'BP',
          hari: 'senin',
          tgl: new Date('2022-03-07'),
          pasienAnak: {
            connect: {
              id: pasienAnakId,
            },
          },
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/pasien-antrian/${pasienAntrianId}`)
        .send({
          nomorUrut: 1,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not update kapasitas antrian and return 400 status code when the given paramer id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/pasien-antrian/${randomString(36)}`)
        .send({
          nomorUrut: 2,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should not update kapasitas antrian and return 404 status code when pasien antrian with the given id cannot be found in database', async () => {
      await request(app.getHttpServer())
        .patch(`/api/pasien-antrian/${uuidv4()}`)
        .send({
          nomorUrut: 2,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('DELETE (deletePasienAntrian)', () => {
    it('should delete pasien antrian and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/pasien-antrian/${pasienAntrianId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nomorUrut');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('hari');
      expect(response.body).toHaveProperty('tgl');
      expect(response.body).toHaveProperty('pasienId');
      expect(response.body).toHaveProperty('pasienAnakId');
      expect(response.body).toHaveProperty('jadwalPraktekId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(pasienAntrianId);
      expect(response.body.nomorUrut).toEqual(2);
      expect(response.body.status).toEqual('BP');
      expect(response.body.hari).toEqual('senin');
      expect(moment(response.body.tgl).format('YYYY-MM-DD')).toEqual(
        '2022-03-07',
      );
      expect(response.body.pasienId).toEqual(pasienId);
      expect(response.body.pasienAnakId).toBeNull();
      expect(response.body.jadwalPraktekId).toEqual(jadwalPraktekId);
    });

    it('should not delete pasien antrian when pasien antrian with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/pasien-antrian/${jadwalPraktekId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);

      await request(app.getHttpServer())
        .delete(`/api/pasien-antrian/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should not delete pasien antrian when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/pasien-antrian/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
