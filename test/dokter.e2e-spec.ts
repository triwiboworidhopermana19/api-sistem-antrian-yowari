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
import { UserModule } from '../src/modules/user';
import { DokterModule } from '../src/modules/dokter';
import { randomString } from '../src/common/functions';
import { genSaltSync, hashSync } from 'bcrypt';
import { useContainer } from 'class-validator';
import { SpesialisModule } from '../src/modules/spesialis';
import { PoliklinikModule } from '../src/modules/poliklinik';

@Module({
  imports: [
    PrismaModule,
    SpesialisModule,
    PoliklinikModule,
    UserModule,
    DokterModule,
  ],
})
class TestModule {}

describe('DokterController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let dokterId: string;

  let poliklinikId: string, spesialisId: string;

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

    poliklinikId = poliklinik.id;

    spesialisId = spesialis.id;
  });

  afterAll(async () => {
    await prismaService.role.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.poliklinik.deleteMany();
    await prismaService.spesialis.deleteMany();
    await prismaService.dokter.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createDokter)', () => {
    it('should create dokter and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/dokter')
        .send({
          nip: '01234567890123456',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
          password: 'secret',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      dokterId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nip');
      expect(response.body).toHaveProperty('spesialisId');
      expect(response.body).toHaveProperty('poliklinikId');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.nip).toEqual('01234567890123456');
      expect(response.body.spesialisId).toEqual(spesialisId);
      expect(response.body.poliklinikId).toEqual(poliklinikId);
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.pendidikan).toBeNull();
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1980, 7, 3)).toEqual(
        true,
      );
    });

    it('should not create dokter when dokter already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/dokter')
        .send({
          nip: '01234567890123456',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
          password: 'secret',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create dokter when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/dokter')
        .send({
          nip: '01234567890123456',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'invalidemail',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
          password: 'secret',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/dokter')
        .send({
          nip: '01234567890123456',
          spesialisId,
          poliklinikId,
          agama: 'E',
          asal: 'jayapura',
          email: 'invalidemail',
          golDarah: 'C',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
          password: 'secret',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (dokter)', () => {
    it('should get one dokter that match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/dokter/${dokterId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nip');
      expect(response.body).toHaveProperty('spesialisId');
      expect(response.body).toHaveProperty('poliklinikId');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(dokterId);
      expect(response.body.nip).toEqual('01234567890123456');
      expect(response.body.spesialisId).toEqual(spesialisId);
      expect(response.body.poliklinikId).toEqual(poliklinikId);
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.pendidikan).toBeNull();
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1980, 7, 3)).toEqual(
        true,
      );
    });

    it('should not get one dokter and return 404 status code when dokter with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/dokter/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one dokter and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/dokter/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (dokters)', () => {
    it('should get list of dokter', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][namaLengkap]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/dokter')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of dokter when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][namaLengkap]', 'desc');

      await request(app.getHttpServer())
        .get('/api/dokter')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('PATCH (updateDokter)', () => {
    it('should update existing dokter and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/dokter/${dokterId}`)
        .send({
          noTelp: '081392515990',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nip');
      expect(response.body).toHaveProperty('spesialisId');
      expect(response.body).toHaveProperty('poliklinikId');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(dokterId);
      expect(response.body.nip).toEqual('01234567890123456');
      expect(response.body.spesialisId).toEqual(spesialisId);
      expect(response.body.poliklinikId).toEqual(poliklinikId);
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.noTelp).not.toEqual('081392515999');
      expect(response.body.noTelp).toEqual('081392515990');
      expect(response.body.pendidikan).toBeNull();
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1980, 7, 3)).toEqual(
        true,
      );
    });

    it('should not update when the dokter with nip or email already taken by another dokter', async () => {
      await prismaService.dokter.create({
        data: {
          poliklinik: {
            connect: {
              id: poliklinikId,
            },
          },
          spesialis: {
            connect: {
              id: spesialisId,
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

      await request(app.getHttpServer())
        .patch(`/api/dokter/${dokterId}`)
        .send({
          nip: '0987654321234567',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);

      await request(app.getHttpServer())
        .patch(`/api/dokter/${dokterId}`)
        .send({
          email: 'test@mail.com',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when dokter with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/dokter/${uuidv4()}`)
        .send({
          namaLengkap: 'rrrr ppp ttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update dokter and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/dokter/${randomString(36)}`)
        .send({
          namaLengkap: 'rrrr ppp ttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteDokter)', () => {
    it('should delete dokter and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/dokter/${dokterId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('nip');
      expect(response.body).toHaveProperty('spesialisId');
      expect(response.body).toHaveProperty('poliklinikId');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');

      expect(response.body.id).toEqual(dokterId);
      expect(response.body.nip).toEqual('01234567890123456');
      expect(response.body.spesialisId).toEqual(spesialisId);
      expect(response.body.poliklinikId).toEqual(poliklinikId);
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.noTelp).toEqual('081392515990');
      expect(response.body.pendidikan).toBeNull();
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1980, 7, 3)).toEqual(
        true,
      );
    });

    it('should not delete dokter when dokter with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/dokter/${dokterId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);

      await request(app.getHttpServer())
        .delete(`/api/dokter/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete dokter when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/dokter/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });
});

function compareBirthDate(
  value: string,
  year: number,
  month: number,
  day: number,
) {
  const birthDate = new Date(value);

  if (birthDate.getFullYear() !== year) {
    return false;
  }

  if (birthDate.getMonth() !== month) {
    return false;
  }

  return birthDate.getDay() !== day;
}
