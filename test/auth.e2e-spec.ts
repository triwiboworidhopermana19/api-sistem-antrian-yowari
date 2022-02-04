import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { PrismaModule, PrismaService } from '../src/modules/prisma';
import { User } from '@prisma/client';
import { genSaltSync, hashSync } from 'bcrypt';
import { AuthModule } from '../src/modules/auth/auth.module';
import { UserModule } from '../src/modules/user/user.module';
import { CoreModule } from '../src/modules/core/core.module';
import * as cookieParser from 'cookie-parser';

describe('AuthController (e2e)', () => {
  let prismaService: PrismaService;

  let app: INestApplication;

  let testUser: User;
  let testAccessToken: string;
  let testRefreshToken: string;
  let moduleFixture: TestingModule;

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [CoreModule, PrismaModule, UserModule, AuthModule],
    }).compile();

    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    app.use(cookieParser());

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        forbidUnknownValues: true,
      }),
    );

    testUser = await prismaService.user.create({
      data: {
        username: 'testusername',
        password: hashSync('testpassword', genSaltSync(10)),
        status: 'A',
        role: {
          connectOrCreate: {
            where: {
              namaRole: 'pasien',
            },
            create: {
              namaRole: 'pasien',
            },
          },
        },
      },
    });

    await app.init();
  });

  afterAll(async () => {
    await prismaService.refreshToken.deleteMany();
    await prismaService.accessToken.deleteMany();
    await prismaService.user.deleteMany();
    await prismaService.role.deleteMany();
    await prismaService.$disconnect();
  });

  describe('login', () => {
    it('should logged in user and return access token when username and password is valid', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          username: 'testusername',
          password: 'testpassword',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');

      testAccessToken = response.body.accessToken;
      testRefreshToken = response.body.refreshToken;
    });

    it('should not logged in user when username or password is invalid and return 401 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          username: 'invalidusername',
          password: 'testpassword',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          username: 'testusername',
          password: 'invalidpassword',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);
    });

    it('should not logged in user when password is too short and return 400 status code', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          username: 'testusername',
          password: 'abc',
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('refresh', () => {
    let oldAccessToken: string;
    let oldRefreshToken: string;

    it('should refresh access token when given refresh token is valid and not expired', async () => {
      oldAccessToken = testAccessToken;
      oldRefreshToken = testRefreshToken;

      const response = await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .send({
          refreshToken: testRefreshToken,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');

      testAccessToken = response.body.accessToken;
      testRefreshToken = response.body.refreshToken;

      expect(oldAccessToken).not.toEqual(testAccessToken);
      expect(oldRefreshToken).not.toEqual(testRefreshToken);
    });

    it('should not refresh access token with same refresh token requested before', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .send({
          refreshToken: oldRefreshToken,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);
    });
  });

  describe('user', () => {
    it('should get current authenticated user when provide valid access token as authorization header', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/user')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${testAccessToken}`)
        .expect('Content-Type', /json/)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('roleId');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should return status code 401 when provide invalid access token as authorization header', async () => {
      await request(app.getHttpServer())
        .get('/api/auth/user')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer invalidaccesstoken`)
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);
    });
  });

  describe('logout', () => {
    it('should logged out user and revoke all tokens for authentication', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${testAccessToken}`)
        .expect(HttpStatus.NO_CONTENT);

      const dbToken = await prismaService.accessToken.findFirst({
        where: {
          accessToken: testAccessToken,
        },
      });

      const dbRefreshToken = await prismaService.refreshToken.findMany({
        where: {
          accessTokenId: dbToken.id,
        },
      });

      expect(dbToken.revoked).toEqual(true);

      for (let i = 0; i < dbRefreshToken.length; i++) {
        expect(dbRefreshToken[i].revoked).toEqual(true);
      }
    });

    it('should not access protected route when token already revoked', async () => {
      await request(app.getHttpServer())
        .get('/api/auth/user')
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${testAccessToken}`)
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);

      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .send({
          refreshToken: testRefreshToken,
        })
        .set('Accept', 'application/json')
        .expect('Content-Type', /json/)
        .expect(HttpStatus.UNAUTHORIZED);
    });
  });
});
