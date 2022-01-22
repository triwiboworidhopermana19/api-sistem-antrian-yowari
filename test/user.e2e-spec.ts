import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { UserModule } from '../src/modules/user/user.module';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { randomString } from '../src/common/functions';
import { v4 as uuidv4 } from 'uuid';
import { RoleModule } from '../src/modules/role';
import { useContainer } from 'class-validator';
import { Role } from '@prisma/client';

describe('UserController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let userId: string;

  let role: Role;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, RoleModule, UserModule],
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

    useContainer(app.select(RoleModule), { fallbackOnErrors: true });

    await app.init();
  });

  afterAll(async () => {
    await prismaService.user.deleteMany();
    await prismaService.role.deleteMany();
  });

  describe('POST (createUser)', () => {
    it('should create user and return 201 status code', async () => {
      role = await prismaService.role.create({
        data: {
          namaRole: 'pasien',
        },
      });

      const response = await request(app.getHttpServer())
        .post('/api/user')
        .send({
          username: 'testing',
          password: 'testing',
          status: 'A',
          roleId: role.id,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.CREATED);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('status');
      expect(response.body.username).toEqual('testing');
      expect(response.body.status).toEqual('A');

      userId = response.body.id;
    });

    it('should not create user when user already exist and return 422 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/user')
        .send({
          username: 'testing',
          password: 'testing',
          status: 'A',
          roleId: role.id,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('should not create user when the given data was invalid an return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/user')
        .send({
          username: randomString(45),
          password: 'testing',
          status: 'A',
          roleId: randomString(36),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);

      await request(app.getHttpServer())
        .post('/api/user')
        .send({
          username: randomString(45),
          password: 'testing',
          status: 'A',
          roleId: uuidv4(),
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (user)', () => {
    it('should get one user match the given id and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/user/${userId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('status');
      expect(response.body.id).toEqual(userId);
      expect(response.body.username).toEqual('testing');
      expect(response.body.status).toEqual('A');
    });

    it('should not get one user and return 404 status code when user with given id is not found', async () => {
      await request(app.getHttpServer())
        .get(`/api/user/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('shold not get one user and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .get(`/api/user/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET (users)', () => {
    it('should get list of user', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '100');
      query.set('order[0][username]', 'desc');

      const response = await request(app.getHttpServer())
        .get('/api/user')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body).not.toHaveLength(0);
    });

    it('should not get list of user when the given data was invalid', async () => {
      const query = new URLSearchParams();

      query.set('skip', '0');
      query.set('take', '1000');
      query.set('order[0][user]', 'desc');

      await request(app.getHttpServer())
        .get('/api/user')
        .query(query.toString())
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });

  describe('PATCH (updateUser)', () => {
    it('should update existing user and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/user/${userId}`)
        .send({
          username: 'testupdateusername',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('status');
      expect(response.body.username).not.toEqual('testing');
      expect(response.body.username).toEqual('testupdateusername');
      expect(response.body.status).toEqual('A');
    });

    it('should not update when the user with username already taken by another user', async () => {
      await prismaService.user.create({
        data: {
          username: 'usernameexist',
          password: 'usernameexist',
          status: 'A',
          role: {
            connect: {
              id: role.id,
            },
          },
        },
      });

      await request(app.getHttpServer())
        .patch(`/api/user/${userId}`)
        .send({
          username: 'usernameexist',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(422);
    });

    it('should not update when user with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .patch(`/api/role/${uuidv4()}`)
        .send({
          username: 'ttttttttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('shold not update user and return 400 status code when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .patch(`/api/role/${randomString(36)}`)
        .send({
          username: 'ttttttttt',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE (deleteUser)', () => {
    it('should delete user and return 200 status code', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/user/${userId}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('status');
      expect(response.body.username).toEqual('testupdateusername');
      expect(response.body.status).toEqual('A');
    });

    it('should not delete user when user with given id cannot be found', async () => {
      await request(app.getHttpServer())
        .delete(`/api/user/${uuidv4()}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(404);
    });

    it('should not delete user when the given parameter id is invalid uuid', async () => {
      await request(app.getHttpServer())
        .delete(`/api/user/${randomString(36)}`)
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(400);
    });
  });
});
