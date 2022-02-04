import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AccessToken, RefreshToken, User } from '@prisma/client';
import { Request, Response } from 'express';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto';

describe('AuthController', () => {
  let controller: AuthController;

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockExpressResponse = {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  };

  const mockAuthService = {
    validateUser: jest.fn(),
    checkStatusUser: jest.fn(),
    generateAccessToken: jest.fn(),
    generateRefreshToken: jest.fn(),
  };

  const mockPrismaService = {
    accessToken: {
      create: jest.fn(),
    },
  };

  const user: User = {
    id: randomString(36),
    username: 'testusername',
    password: randomString(45),
    status: 'A',
    roleId: randomString(36),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const accessToken: AccessToken = {
    id: randomString(36),
    accessToken: randomString(120),
    revoked: false,
    userId: user.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const refreshToken: RefreshToken = {
    id: randomString(36),
    refreshToken: randomString(120),
    revoked: false,
    accessTokenId: accessToken.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const fakeJwt =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule, PrismaModule],
      controllers: [AuthController],
      providers: [AuthService],
    })
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .overrideProvider(AuthService)
      .useValue(mockAuthService)
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    for (const key in mockConfigService) {
      mockConfigService[key].mockClear();
    }
    for (const key in mockExpressResponse) {
      mockExpressResponse[key].mockClear();
    }
    for (const key in mockAuthService) {
      mockAuthService[key].mockClear();
    }
    for (const key in mockPrismaService.accessToken) {
      mockPrismaService.accessToken[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should logged in user', async () => {
      // arrange
      const loginDto: LoginDto = {
        username: randomString(15),
        password: randomString(45),
      };

      mockAuthService.validateUser.mockResolvedValueOnce(user);

      mockAuthService.checkStatusUser.mockResolvedValueOnce(undefined);

      mockAuthService.generateAccessToken.mockResolvedValueOnce(fakeJwt);

      mockAuthService.generateRefreshToken.mockResolvedValueOnce(fakeJwt);

      mockPrismaService.accessToken.create.mockResolvedValueOnce(accessToken);

      mockConfigService.get.mockReturnValueOnce(7200);

      mockConfigService.get.mockReturnValueOnce(false);

      mockConfigService.get.mockReturnValueOnce(false);

      mockConfigService.get.mockReturnValueOnce(false);

      mockExpressResponse.cookie.mockReturnThis();

      // act
      const tResult = await controller.login(
        loginDto,
        mockExpressResponse as unknown as Response,
      );

      // assert
      expect(tResult).toMatchObject({
        accessToken: fakeJwt,
        refreshToken: fakeJwt,
      });
      expect(mockAuthService.validateUser).toHaveBeenCalled();
      expect(mockAuthService.validateUser).toHaveBeenCalledTimes(1);
      expect(mockAuthService.validateUser).toHaveBeenCalledWith({
        input: {
          username: loginDto.username,
          password: loginDto.password,
        },
      });
      expect(mockAuthService.checkStatusUser).toHaveBeenCalled();
      expect(mockAuthService.checkStatusUser).toHaveBeenCalledTimes(1);
      expect(mockAuthService.checkStatusUser).toHaveBeenCalledWith({
        input: {
          user,
        },
      });
      expect(mockAuthService.generateAccessToken).toHaveBeenCalled();
      expect(mockAuthService.generateAccessToken).toHaveBeenCalledTimes(1);
      expect(mockAuthService.generateAccessToken).toHaveBeenCalledWith({
        input: {
          sub: user.id,
          aud: user.username,
        },
      });
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalled();
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalledTimes(1);
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalledWith({
        input: {
          sub: user.id,
          aud: user.username,
        },
      });
      expect(mockPrismaService.accessToken.create).toHaveBeenCalled();
      expect(mockPrismaService.accessToken.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.accessToken.create).toHaveBeenLastCalledWith({
        data: {
          accessToken: fakeJwt,
          revoked: false,
          userId: user.id,
          refreshToken: {
            create: {
              refreshToken: fakeJwt,
              revoked: false,
            },
          },
        },
      });
      expect(mockConfigService.get).toHaveBeenCalled();
      expect(mockConfigService.get).toHaveBeenCalledTimes(4);
      expect(mockConfigService.get).toHaveBeenNthCalledWith(
        1,
        'REFRESH_TOKEN_EXP',
      );
      expect(mockConfigService.get).toHaveBeenNthCalledWith(2, 'NODE_ENV');
      expect(mockConfigService.get).toHaveBeenNthCalledWith(3, 'NODE_ENV');
      expect(mockConfigService.get).toHaveBeenNthCalledWith(4, 'NODE_ENV');
      expect(mockExpressResponse.cookie).toHaveBeenCalled();
      expect(mockExpressResponse.cookie).toHaveBeenCalledTimes(1);
      expect(mockExpressResponse.cookie).toHaveBeenCalledWith(
        'refresh-token',
        fakeJwt,
        {
          maxAge: 7200000,
          httpOnly: false,
          signed: false,
          secure: false,
          sameSite: 'lax',
        },
      );
    });
  });

  describe('refresh', () => {
    const fakeExpressRequest = {
      user,
    };

    it('should refresh access token user', async () => {
      mockAuthService.checkStatusUser.mockResolvedValueOnce(undefined);

      mockAuthService.generateAccessToken.mockResolvedValueOnce(fakeJwt);

      mockAuthService.generateRefreshToken.mockResolvedValueOnce(fakeJwt);

      mockPrismaService.accessToken.create.mockResolvedValueOnce(accessToken);

      mockConfigService.get.mockReturnValueOnce(7200);

      mockConfigService.get.mockReturnValueOnce(false);

      mockConfigService.get.mockReturnValueOnce(false);

      mockConfigService.get.mockReturnValueOnce(false);

      mockExpressResponse.clearCookie.mockReturnThis();

      mockExpressResponse.cookie.mockReturnThis();

      // act
      const tResult = await controller.refresh(
        fakeExpressRequest as unknown as Request,
        mockExpressResponse as unknown as Response,
      );

      // assert
      expect(tResult).toMatchObject({
        accessToken: fakeJwt,
        refreshToken: fakeJwt,
      });
      expect(mockAuthService.checkStatusUser).toHaveBeenCalled();
      expect(mockAuthService.checkStatusUser).toHaveBeenCalledTimes(1);
      expect(mockAuthService.checkStatusUser).toHaveBeenCalledWith({
        input: {
          user,
        },
      });
      expect(mockAuthService.generateAccessToken).toHaveBeenCalled();
      expect(mockAuthService.generateAccessToken).toHaveBeenCalledTimes(1);
      expect(mockAuthService.generateAccessToken).toHaveBeenCalledWith({
        input: {
          sub: user.id,
          aud: user.username,
        },
      });
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalled();
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalledTimes(1);
      expect(mockAuthService.generateRefreshToken).toHaveBeenCalledWith({
        input: {
          sub: user.id,
          aud: user.username,
        },
      });
      expect(mockPrismaService.accessToken.create).toHaveBeenCalled();
      expect(mockPrismaService.accessToken.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.accessToken.create).toHaveBeenLastCalledWith({
        data: {
          accessToken: fakeJwt,
          revoked: false,
          userId: user.id,
          refreshToken: {
            create: {
              refreshToken: fakeJwt,
              revoked: false,
            },
          },
        },
      });
      expect(mockConfigService.get).toHaveBeenCalled();
      expect(mockConfigService.get).toHaveBeenCalledTimes(4);
      expect(mockConfigService.get).toHaveBeenNthCalledWith(
        1,
        'REFRESH_TOKEN_EXP',
      );
      expect(mockConfigService.get).toHaveBeenNthCalledWith(2, 'NODE_ENV');
      expect(mockConfigService.get).toHaveBeenNthCalledWith(3, 'NODE_ENV');
      expect(mockConfigService.get).toHaveBeenNthCalledWith(4, 'NODE_ENV');
      expect(mockExpressResponse.clearCookie).toHaveBeenCalled();
      expect(mockExpressResponse.clearCookie).toHaveBeenCalledTimes(1);
      expect(mockExpressResponse.clearCookie).toHaveBeenCalledWith(
        'refresh-token',
      );
      expect(mockExpressResponse.cookie).toHaveBeenCalled();
      expect(mockExpressResponse.cookie).toHaveBeenCalledTimes(1);
      expect(mockExpressResponse.cookie).toHaveBeenCalledWith(
        'refresh-token',
        fakeJwt,
        {
          maxAge: 7200000,
          httpOnly: false,
          signed: false,
          secure: false,
          sameSite: 'lax',
        },
      );
    });
  });

  describe('logout', () => {
    it('should logged out user and clear all user cookie', async () => {
      // arrange
      mockExpressResponse.clearCookie.mockReturnThis();

      // act
      const tResult = await controller.logout(
        mockExpressResponse as unknown as Response,
      );

      // assert
      expect(tResult).toBeUndefined();
      expect(mockExpressResponse.clearCookie).toHaveBeenCalled();
      expect(mockExpressResponse.clearCookie).toHaveBeenCalledTimes(1);
      expect(mockExpressResponse.clearCookie).toHaveBeenCalledWith(
        'refresh-token',
      );
    });
  });

  describe('user', () => {
    it('should get and return current authenticated user', async () => {
      // arrange
      const fakeExpressRequest = {
        user,
      };

      // act
      const tResult = await controller.user(
        fakeExpressRequest as unknown as Request,
      );

      // assert
      expect(tResult).toMatchObject({
        id: user.id,
        username: user.username,
        status: user.status,
        roleId: user.roleId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
      expect(tResult).not.toHaveProperty('password');
    });
  });
});
