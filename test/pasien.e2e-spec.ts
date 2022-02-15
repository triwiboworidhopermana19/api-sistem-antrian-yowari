import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { PasienModule } from '../src/modules/pasien';
import { UserModule } from '../src/modules/user';
import { v4 as uuidv4 } from 'uuid';
import { prefixRandomString, randomString } from '../src/common/functions';
import { genSaltSync, hashSync } from 'bcrypt';

describe('PasienController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let pasienId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, UserModule, PasienModule],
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
    await prismaService.role.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.pasien.deleteMany();
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST (createPasien)', () => {
    it('should create pasien and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/pasien')
        .send({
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
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      pasienId = response.body.id;

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('noRegistrasi');
      expect(response.body).toHaveProperty('nik');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('namaSuami');
      expect(response.body).toHaveProperty('namaIstri');
      expect(response.body).toHaveProperty('namaAyah');
      expect(response.body).toHaveProperty('namaIbu');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect((response.body.noRegistrasi as string).startsWith('YWR-')).toEqual(
        true,
      );
      expect(response.body.nik).toEqual('1234567890987654');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1998, 9, 19)).toEqual(
        true,
      );
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.pendidikan).toEqual('S1');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.namaSuami).toBeNull();
      expect(response.body.namaIstri).toBeNull();
      expect(response.body.namaAyah).toEqual('example');
      expect(response.body.namaIbu).toEqual('example');
    });

    it('should not create pasien when pasien already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien')
        .send({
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
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create pasien when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/pasien')
        .send({
          nik: '1234567890987654',
          namaLengkap: 'example',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1998, 9, 19),
          jenisKelamin: 'E',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'example@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien')
        .send({
          nik: '1234567890987654',
          namaLengkap: 'example',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1998, 9, 19),
          jenisKelamin: 'L',
          agama: 'ATHEIS',
          golDarah: 'A',
          email: 'example@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/pasien')
        .send({
          nik: '1234567890987654',
          namaLengkap: 'example',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1998, 9, 19),
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'invalidemail ',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (pasien)', () => {
    it('should get one pasien match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/pasien/${pasienId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('noRegistrasi');
      expect(response.body).toHaveProperty('nik');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('namaSuami');
      expect(response.body).toHaveProperty('namaIstri');
      expect(response.body).toHaveProperty('namaAyah');
      expect(response.body).toHaveProperty('namaIbu');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect((response.body.noRegistrasi as string).startsWith('YWR-')).toEqual(
        true,
      );
      expect(response.body.id).toEqual(pasienId);
      expect(response.body.nik).toEqual('1234567890987654');
      expect(response.body.namaLengkap).toEqual('example');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1998, 9, 19)).toEqual(
        true,
      );
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.pendidikan).toEqual('S1');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.namaSuami).toBeNull();
      expect(response.body.namaIstri).toBeNull();
      expect(response.body.namaAyah).toEqual('example');
      expect(response.body.namaIbu).toEqual('example');
    });

    it('should not get one pasien and return 404 status code when pasien with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/pasien/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one pasien and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/pasien/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (pasiens)', () => {
    it('should get list of pasien', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][namaLengkap]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/pasien')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of pasien when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][namaLengkap]', 'desc');

      await request(app.getHttpServer())
        .get('/api/pasien')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('PATCH (updatePasien)', () => {
    it('should update existing pasien and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/pasien/${pasienId}`)
        .send({
          namaLengkap: 'updatedNamaLengkap',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('noRegistrasi');
      expect(response.body).toHaveProperty('nik');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('namaSuami');
      expect(response.body).toHaveProperty('namaIstri');
      expect(response.body).toHaveProperty('namaAyah');
      expect(response.body).toHaveProperty('namaIbu');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect((response.body.noRegistrasi as string).startsWith('YWR-')).toEqual(
        true,
      );
      expect(response.body.id).toEqual(pasienId);
      expect(response.body.nik).toEqual('1234567890987654');
      expect(response.body.namaLengkap).not.toEqual('example');
      expect(response.body.namaLengkap).toEqual('updatedNamaLengkap');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1998, 9, 19)).toEqual(
        true,
      );
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.pendidikan).toEqual('S1');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.namaSuami).toBeNull();
      expect(response.body.namaIstri).toBeNull();
      expect(response.body.namaAyah).toEqual('example');
      expect(response.body.namaIbu).toEqual('example');
    });

    it('should not update when the pasien with nik or email already taken by another pasien', async () => {
      await prismaService.pasien.create({
        data: {
          nik: reverseString('1234567890987654'),
          namaLengkap: 'example',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1998, 9, 19),
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'update@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081392515999',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
          user: {
            create: {
              username: prefixRandomString('YWR', 6),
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

      await request(app.getHttpServer())
        .patch(`/api/pasien/${pasienId}`)
        .send({
          nik: reverseString('1234567890987654'),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);

      await request(app.getHttpServer())
        .patch(`/api/pasien/${pasienId}`)
        .send({
          email: 'update@mail.com',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when pasien with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/pasien/${uuidv4()}`)
        .send({
          namaLengkap: 'rrrr ppp ttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update pasien and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/pasien/${randomString(36)}`)
        .send({
          namaLengkap: 'rrrr ppp ttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deletePasien)', () => {
    it('should delete pasien and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/pasien/${pasienId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('noRegistrasi');
      expect(response.body).toHaveProperty('nik');
      expect(response.body).toHaveProperty('namaLengkap');
      expect(response.body).toHaveProperty('tempatLahir');
      expect(response.body).toHaveProperty('tglLahir');
      expect(response.body).toHaveProperty('jenisKelamin');
      expect(response.body).toHaveProperty('agama');
      expect(response.body).toHaveProperty('golDarah');
      expect(response.body).toHaveProperty('email');
      expect(response.body).toHaveProperty('asal');
      expect(response.body).toHaveProperty('suku');
      expect(response.body).toHaveProperty('pendidikan');
      expect(response.body).toHaveProperty('noTelp');
      expect(response.body).toHaveProperty('photo');
      expect(response.body).toHaveProperty('namaSuami');
      expect(response.body).toHaveProperty('namaIstri');
      expect(response.body).toHaveProperty('namaAyah');
      expect(response.body).toHaveProperty('namaIbu');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect((response.body.noRegistrasi as string).startsWith('YWR-')).toEqual(
        true,
      );
      expect(response.body.id).toEqual(pasienId);
      expect(response.body.nik).toEqual('1234567890987654');
      expect(response.body.namaLengkap).toEqual('updatedNamaLengkap');
      expect(response.body.tempatLahir).toEqual('jayapura');
      expect(compareBirthDate(response.body.tglLahir, 1998, 9, 19)).toEqual(
        true,
      );
      expect(response.body.jenisKelamin).toEqual('L');
      expect(response.body.agama).toEqual('ISLAM');
      expect(response.body.golDarah).toEqual('A');
      expect(response.body.email).toEqual('example@mail.com');
      expect(response.body.asal).toEqual('jayapura');
      expect(response.body.suku).toEqual('jawa');
      expect(response.body.pendidikan).toEqual('S1');
      expect(response.body.noTelp).toEqual('081392515999');
      expect(response.body.photo).toEqual('https://picsum.photos/200');
      expect(response.body.namaSuami).toBeNull();
      expect(response.body.namaIstri).toBeNull();
      expect(response.body.namaAyah).toEqual('example');
      expect(response.body.namaIbu).toEqual('example');
    });

    it('should not delete pasien when pasien with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/pasien/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete pasien when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/pasien/${randomString(36)}`)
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

function reverseString(str: string) {
  const splitStr = str.split('');
  const reverseArr = splitStr.reverse();
  const joinedArr = reverseArr.join('');
  return joinedArr;
}
