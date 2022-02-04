import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { User } from '@prisma/client';
import { randomString } from '../../common/functions';
import { UserModule } from '../user/user.module';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';
import {
  CheckStatusUserArgs,
  GenerateAccessTokenArgs,
  ValidateUserArgs,
} from './interfaces';

jest.mock('rand-token', () => {
  // Require the original module to not be mocked...
  const originalModule = jest.requireActual('rand-token');

  return {
    __esModule: true, // Use it when dealing with esModules
    ...originalModule,
    generate: jest.fn().mockReturnValue('generatedrandomvalue'),
  };
});

describe('AuthService', () => {
  let service: AuthService;

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  const mockUserService = {
    user: jest.fn(),
    comparePassword: jest.fn(),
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule, JwtModule, UserModule],
      providers: [AuthService],
    })
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .overrideProvider(JwtService)
      .useValue(mockJwtService)
      .overrideProvider(UserService)
      .useValue(mockUserService)
      .compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    for (const key in mockConfigService) {
      mockConfigService[key].mockClear();
    }
    for (const key in mockJwtService) {
      mockJwtService[key].mockClear();
    }
    for (const key in mockUserService) {
      mockUserService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should validate user when only provide username as arguments', async () => {
      // arrange
      const args: ValidateUserArgs = {
        input: {
          username: 'testusername',
        },
      };

      mockUserService.user.mockResolvedValueOnce(user);

      // act
      const tResult = await service.validateUser(args);

      // assert
      expect(tResult).toEqual(user);
      expect(mockUserService.user).toHaveBeenCalled();
      expect(mockUserService.user).toHaveBeenCalledTimes(1);
      expect(mockUserService.user).toHaveBeenCalledWith({
        where: {
          username: args.input.username,
        },
      });
      expect(mockUserService.comparePassword).not.toHaveBeenCalled();
    });

    it('should validate username and password and return validated user when username and password is valid', async () => {
      // arrange
      const args: ValidateUserArgs = {
        input: {
          username: 'testusername',
          password: user.password,
        },
      };

      mockUserService.user.mockResolvedValueOnce(user);
      mockUserService.comparePassword.mockResolvedValueOnce(true);

      // act
      const tResult = await service.validateUser(args);

      // assert
      expect(tResult).toEqual(user);
      expect(mockUserService.user).toHaveBeenCalled();
      expect(mockUserService.user).toHaveBeenCalledTimes(1);
      expect(mockUserService.user).toHaveBeenCalledWith({
        where: {
          username: args.input.username,
        },
      });
      expect(mockUserService.comparePassword).toHaveBeenCalled();
      expect(mockUserService.comparePassword).toHaveBeenCalledTimes(1);
      expect(mockUserService.comparePassword).toHaveBeenCalledWith({
        input: {
          plainText: args.input.password,
          hash: user.password,
        },
      });
    });

    it('should throw UnauthorizedException when provided username was invalid', async () => {
      // arrange
      const args: ValidateUserArgs = {
        input: {
          username: randomString(15),
          password: user.password,
        },
      };

      mockUserService.user.mockImplementationOnce((args) => {
        if (args.where.username !== user.username) {
          return null;
        }

        return user;
      });

      // act
      const tResult = service.validateUser(args);

      // assert
      await expect(tResult).rejects.toThrow(UnauthorizedException);
      expect(mockUserService.user).toHaveBeenCalled();
      expect(mockUserService.user).toHaveBeenCalledTimes(1);
      expect(mockUserService.user).toHaveBeenCalledWith({
        where: {
          username: args.input.username,
        },
      });
      expect(mockUserService.comparePassword).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when provided password was invalid', async () => {
      const args: ValidateUserArgs = {
        input: {
          username: 'testusername',
          password: randomString(45),
        },
      };

      mockUserService.user.mockResolvedValueOnce(user);
      mockUserService.comparePassword.mockImplementationOnce((args) => {
        return args.input.plainText === args.input.hash;
      });

      // act
      const tResult = service.validateUser(args);

      // assert
      await expect(tResult).rejects.toThrow(UnauthorizedException);
      expect(mockUserService.user).toHaveBeenCalled();
      expect(mockUserService.user).toHaveBeenCalledTimes(1);
      expect(mockUserService.user).toHaveBeenCalledWith({
        where: {
          username: args.input.username,
        },
      });
      expect(mockUserService.comparePassword).toHaveBeenCalled();
      expect(mockUserService.comparePassword).toHaveBeenCalledTimes(1);
      expect(mockUserService.comparePassword).toHaveBeenCalledWith({
        input: {
          plainText: args.input.password,
          hash: user.password,
        },
      });
    });
  });

  describe('checkStatusUser', () => {
    afterEach(() => {
      user.status = 'A';
    });

    it('should throw ForbiddenException when status of user is B', async () => {
      // arrange
      user.status = 'B';

      const args: CheckStatusUserArgs = {
        input: {
          user,
        },
      };

      // act
      const tResult = service.checkStatusUser(args);

      // assert
      await expect(tResult).rejects.toThrow(ForbiddenException);
    });

    it('should return undefined when status of user is not B', async () => {
      // arrange
      const args: CheckStatusUserArgs = {
        input: {
          user,
        },
      };

      // act
      const tResult = await service.checkStatusUser(args);

      // assert
      expect(tResult).toBeUndefined();
    });
  });

  describe('generateAccessToken', () => {
    const fakeJwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

    it('should generate and return generated access token', async () => {
      // arrange
      const args: GenerateAccessTokenArgs = {
        input: {
          sub: user.id,
          aud: user.username,
        },
      };

      mockJwtService.signAsync.mockResolvedValueOnce(fakeJwt);
      mockConfigService.get.mockReturnValueOnce('secret');
      mockConfigService.get.mockReturnValueOnce(3600);

      // act
      const tResult = await service.generateAccessToken(args);

      // assert
      expect(tResult).toEqual(fakeJwt);
      expect(mockJwtService.signAsync).toHaveBeenCalled();
      expect(mockJwtService.signAsync).toHaveBeenCalledTimes(1);
      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: user.id,
          aud: user.username,
          jti: 'generatedrandomvalue',
        },
        {
          secret: 'secret',
          expiresIn: 3600,
        },
      );
      expect(mockConfigService.get).toHaveBeenCalled();
      expect(mockConfigService.get).toHaveBeenCalledTimes(2);
      expect(mockConfigService.get).toHaveBeenNthCalledWith(1, 'JWT_SECRET');
      expect(mockConfigService.get).toHaveBeenNthCalledWith(2, 'JWT_EXP');
    });
  });

  describe('generateRefreshToken', () => {
    const fakeJwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

    it('should generate and return generated refresh token', async () => {
      // arrange
      const args: GenerateAccessTokenArgs = {
        input: {
          sub: user.id,
          aud: user.username,
        },
      };

      mockJwtService.signAsync.mockResolvedValueOnce(fakeJwt);
      mockConfigService.get.mockReturnValueOnce('secret');
      mockConfigService.get.mockReturnValueOnce(7200);

      // act
      const tResult = await service.generateRefreshToken(args);

      // assert
      expect(tResult).toEqual(fakeJwt);
      expect(mockJwtService.signAsync).toHaveBeenCalled();
      expect(mockJwtService.signAsync).toHaveBeenCalledTimes(1);
      expect(mockJwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: user.id,
          aud: user.username,
          jti: 'generatedrandomvalue',
        },
        {
          secret: 'secret',
          expiresIn: 7200,
        },
      );
      expect(mockConfigService.get).toHaveBeenCalled();
      expect(mockConfigService.get).toHaveBeenCalledTimes(2);
      expect(mockConfigService.get).toHaveBeenNthCalledWith(
        1,
        'REFRESH_TOKEN_SECRET',
      );
      expect(mockConfigService.get).toHaveBeenNthCalledWith(
        2,
        'REFRESH_TOKEN_EXP',
      );
    });
  });
});
