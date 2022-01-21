import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { RoleModule } from '../src/modules/role';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { randomString } from '../src/common/functions';
import { v4 as uuidv4 } from 'uuid';

describe('RoleController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, RoleModule],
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
  });

  describe('POST (createRole)', () => {
    it('should create role and return 201 status code', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/role')
        .send({
          namaRole: 'admin',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('namaRole');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.namaRole).toEqual('admin');
    });

    it('should not create role when role already exists and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/role')
        .send({
          namaRole: 'admin',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create role when the given data was invalid and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/role')
        .send({
          namaRole: 'ad',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (role)', () => {
    it('should get one role match the given id and return 200 status code', async () => {
      const role = await prismaService.role.create({
        data: {
          namaRole: 'pasien',
        },
      });

      const response = await request(app.getHttpServer())
        .get(`/api/role/${role.id}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('namaRole');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(role.id);
      expect(response.body.namaRole).toEqual('pasien');
    });

    it('should not get one role and return 404 status code when role with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/role/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one role and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/role/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (roles)', () => {
    it('should get list of role', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][namaRole]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/role')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of role when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][namaRole]', 'desc');

      await request(app.getHttpServer())
        .get('/api/role')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('updateRole', () => {
    it('should update existing role and return 200 status code', async () => {
      const role = await prismaService.role.findUnique({
        where: {
          namaRole: 'pasien',
        },
      });

      const response = await request(app.getHttpServer())
        .patch(`/api/role/${role.id}`)
        .send({
          namaRole: 'dokter',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('namaRole');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(role.id);
      expect(response.body.namaRole).toEqual('dokter');
    });

    it('should not update when the role name already taken by another role', async () => {
      const role = await prismaService.role.findUnique({
        where: {
          namaRole: 'dokter',
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/role/${role.id}`)
        .send({
          namaRole: 'admin',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when role with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/role/${uuidv4()}`)
        .send({
          namaRole: 'admin',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update role and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/role/${randomString(36)}`)
        .send({
          namaRole: 'admin',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteRole)', () => {
    it('should delete role and return 200 status code', async () => {
      const role = await prismaService.role.findUnique({
        where: {
          namaRole: 'dokter',
        },
      });

      const response = await request(app.getHttpServer())
        .delete(`/api/role/${role.id}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('namaRole');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
      expect(response.body.id).toEqual(role.id);
      expect(response.body.namaRole).toEqual('dokter');
    });

    it('should not delete role when role with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/role/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete role when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/role/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });
});
