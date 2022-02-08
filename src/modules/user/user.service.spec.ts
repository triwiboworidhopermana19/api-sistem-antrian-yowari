import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Status, User } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { UserService } from './user.service';
import * as bcrypt from 'bcrypt';

describe('UserService', () => {
  let service: UserService;

  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const user: User = {
    id: randomString(36),
    username: 'test',
    password: randomString(15),
    roleId: randomString(36),
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'A',
  };

  const users: User[] = [
    user,
    {
      id: randomString(36),
      username: 'randomusername',
      password: randomString(15),
      roleId: randomString(36),
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'A',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [UserService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.user) {
      mockPrismaService.user[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('hashPassword', () => {
    it('should hash password', async () => {
      // arrange
      jest
        .spyOn(bcrypt, 'hash')
        .mockImplementationOnce(() =>
          Promise.resolve(
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          ),
        );

      // act
      const testResult = await service.hashPassword({
        input: {
          plainTextPassword: 'example',
        },
      });

      // assert
      expect(testResult).toEqual(
        '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
      );
    });
  });

  describe('createUser', () => {
    it('should create and return created user', async () => {
      // arrange
      jest
        .spyOn(bcrypt, 'hash')
        .mockImplementationOnce(() =>
          Promise.resolve(
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          ),
        );

      mockPrismaService.user.create.mockResolvedValueOnce(user);

      // act
      const testResult = await service.createUser({
        data: {
          username: user.username,
          password: user.password,
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });

      // assert
      expect(testResult).toMatchObject(user);
      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(mockPrismaService.user.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          username: user.username,
          password:
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });
    });

    it('should not create user when user already exists', async () => {
      // arrange
      jest
        .spyOn(bcrypt, 'hash')
        .mockImplementationOnce(() =>
          Promise.resolve(
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          ),
        );

      mockPrismaService.user.create.mockImplementationOnce((args) => {
        if (users.find((user) => user.username === args.data.username)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the user.username',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createUser({
        data: {
          username: user.username,
          password: user.password,
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(mockPrismaService.user.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          username: user.username,
          password:
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });
    });

    it('should not create user when encounter unexpected error', async () => {
      // arrange
      jest
        .spyOn(bcrypt, 'hash')
        .mockImplementationOnce(() =>
          Promise.resolve(
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          ),
        );

      mockPrismaService.user.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createUser({
        data: {
          username: user.username,
          password: user.password,
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(mockPrismaService.user.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          username: user.username,
          password:
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          status: user.status,
          role: {
            connect: {
              id: user.id,
            },
          },
        },
      });
    });
  });

  describe('user', () => {
    it('should return user when user with given argument is found', async () => {
      // arrange
      mockPrismaService.user.findUnique.mockImplementationOnce((args) =>
        users.find((user) => user.id === args.where.id),
      );

      // act
      const testResult = await service.user({
        where: {
          id: user.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(user);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: {
          id: user.id,
        },
      });
    });

    it('should return undefined when user with given argument is not found', async () => {
      // arrange
      mockPrismaService.user.findUnique.mockImplementationOnce((args) =>
        users.find((user) => user.id === args.where.id),
      );
      const id = randomString(36);

      // act
      const testResult = await service.user({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.user.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('users', () => {
    it('should return list of user', async () => {
      // arrange
      mockPrismaService.user.findMany.mockResolvedValueOnce(users);

      // act
      const testResult = await service.users({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(users);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(users.length);
      expect(mockPrismaService.user.findMany).toHaveBeenCalled();
      expect(mockPrismaService.user.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no users found in database', async () => {
      // arrange
      mockPrismaService.user.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.users({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(users.length);
      expect(mockPrismaService.user.findMany).toHaveBeenCalled();
      expect(mockPrismaService.user.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateUser', () => {
    it('should update and return updated user', async () => {
      // arrange
      const updateData = {
        status: Status.B,
      };

      const updatedUser = user;

      updateData.status = updateData.status;

      mockPrismaService.user.update.mockResolvedValueOnce(updatedUser);

      // act
      const testResult = await service.updateUser({
        data: {
          status: updateData.status,
        },
        where: {
          id: updatedUser.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedUser);
      expect(mockPrismaService.user.update).toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        data: {
          status: updateData.status,
        },
        where: {
          id: updatedUser.id,
        },
      });
    });

    it('should not update user when username to be updated already taken by another user', async () => {
      // arrange
      mockPrismaService.user.update.mockImplementationOnce((args) => {
        if (users.find((user) => user.username === args.data.username)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the user.username',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateUser({
        data: {
          username: 'randomusername',
        },
        where: {
          id: user.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.user.update).toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        data: {
          username: 'randomusername',
        },
        where: {
          id: user.id,
        },
      });
    });

    it('should not update user when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.user.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateUser({
        data: {
          status: 'A',
        },
        where: {
          id: user.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.user.update).toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        data: {
          status: 'A',
        },
        where: {
          id: user.id,
        },
      });
    });

    it('should update and hash password when password is not hashed', async () => {
      // arrange
      jest
        .spyOn(bcrypt, 'hash')
        .mockImplementationOnce(() =>
          Promise.resolve(
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
          ),
        );

      const updateData = {
        status: Status.B,
        password: 'ridhopermana19',
      };

      const updatedUser = user;

      updateData.status = updateData.status;

      mockPrismaService.user.update.mockResolvedValueOnce(updatedUser);

      // act
      const testResult = await service.updateUser({
        data: {
          status: updateData.status,
          password: updateData.password,
        },
        where: {
          id: updatedUser.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedUser);
      expect(mockPrismaService.user.update).toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        data: {
          status: updateData.status,
          password:
            '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
        },
        where: {
          id: updatedUser.id,
        },
      });
    });
  });

  describe('deleteUser', () => {
    it('should delete and return deleted user', async () => {
      // arrange
      mockPrismaService.user.delete.mockImplementationOnce((args) => {
        const index = users.findIndex((user) => user.id === args.where.id);

        if (index > -1) {
          const deletedUser = users[index];

          users.splice(index, 1);

          return deletedUser;
        }
      });

      // act
      const testResult = await service.deleteUser({
        where: {
          id: user.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(user);
      expect(mockPrismaService.user.delete).toHaveBeenCalled();
      expect(mockPrismaService.user.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: {
          id: user.id,
        },
      });
    });

    it('should not delete and return undefined when user is not found', async () => {
      // arrange
      mockPrismaService.user.delete.mockImplementationOnce((args) => {
        const index = users.findIndex((user) => user.id === args.where.id);

        if (index > -1) {
          const deletedUser = users[index];

          users.splice(index, 1);

          return deletedUser;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteUser({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.user.delete).toHaveBeenCalled();
      expect(mockPrismaService.user.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
