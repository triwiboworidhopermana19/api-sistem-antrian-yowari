const mockOmitObject = jest.fn();

import { Test, TestingModule } from '@nestjs/testing';
import { User } from '@prisma/client';
import { Status } from '../../common/enums';
import { randomString } from '../../common/functions';
import { PrismaModule } from '../prisma';
import { UserController } from './user.controller';
import { UserService } from './user.service';

jest.mock('../../common/functions', () => {
  const originalModule = jest.requireActual('../../common/functions');

  return {
    __esModule: true,
    ...originalModule,
    omitObject: mockOmitObject,
  };
});

describe('UserController', () => {
  let controller: UserController;

  const mockUserService = {
    createUser: jest.fn(),
    user: jest.fn(),
    users: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  };

  const randomId = randomString(36);

  const randomRoleId = randomString(36);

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
      controllers: [UserController],
      providers: [UserService],
    })
      .overrideProvider(UserService)
      .useValue(mockUserService)
      .compile();

    controller = module.get<UserController>(UserController);
  });

  afterEach(() => {
    for (const key in mockUserService) {
      mockUserService[key].mockClear();
    }
    mockOmitObject.mockClear();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createUser', () => {
    it('should call createUser from UserService', async () => {
      // arrange
      mockUserService.createUser.mockResolvedValueOnce(user);

      // act
      await controller.createUser({
        username: 'testing',
        password: 'testing',
        status: Status.Aktif,
        roleId: randomRoleId,
      });

      // assert
      expect(mockUserService.createUser).toHaveBeenCalled();
      expect(mockUserService.createUser).toHaveBeenCalledTimes(1);
      expect(mockUserService.createUser).toHaveBeenCalledWith({
        data: {
          username: 'testing',
          password: 'testing',
          status: Status.Aktif,
          role: {
            connect: {
              id: randomRoleId,
            },
          },
        },
      });
      expect(mockOmitObject).toHaveBeenCalled();
      expect(mockOmitObject).toHaveBeenCalledTimes(1);
      expect(mockOmitObject).toHaveBeenCalledWith(user, ['password']);
    });
  });

  describe('user', () => {
    it('should call user from UserService', async () => {
      // arrange
      mockUserService.user.mockResolvedValueOnce(user);

      // act
      await controller.user(randomId);

      // assert
      expect(mockUserService.user).toHaveBeenCalled();
      expect(mockUserService.user).toHaveBeenCalledTimes(1);
      expect(mockUserService.user).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        rejectOnNotFound: undefined,
        where: {
          id: randomId,
        },
      });
      expect(mockOmitObject).toHaveBeenCalled();
      expect(mockOmitObject).toHaveBeenCalledTimes(1);
      expect(mockOmitObject).toHaveBeenCalledWith(user, ['password']);
    });
  });

  describe('users', () => {
    it('should call users from UserService', async () => {
      // arrange
      mockUserService.users.mockResolvedValueOnce(users);

      // act
      await controller.users({
        skip: 0,
        take: 100,
        order: [
          {
            username: 'desc',
          },
        ],
      });

      // assert
      expect(mockUserService.users).toHaveBeenCalled();
      expect(mockUserService.users).toHaveBeenCalledTimes(1);
      expect(mockUserService.users).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        where: undefined,
        cursor: undefined,
        distinct: undefined,
        orderBy: [
          {
            username: 'desc',
          },
        ],
        skip: 0,
        take: 100,
      });
      expect(mockOmitObject).toHaveBeenCalled();
      expect(mockOmitObject).toHaveBeenCalledTimes(2);
      expect(mockOmitObject).toHaveBeenNthCalledWith(1, users[0], ['password']);
      expect(mockOmitObject).toHaveBeenNthCalledWith(2, users[1], ['password']);
    });
  });

  describe('updateUser', () => {
    it('should call updateUser from UserService', async () => {
      // arrange
      const cloneUser = user;

      cloneUser.status = Status.Blokir;

      mockUserService.updateUser.mockResolvedValueOnce(cloneUser);

      // act
      await controller.updateUser(randomId, {
        status: Status.Blokir,
      });

      // assert
      expect(mockUserService.updateUser).toHaveBeenCalled();
      expect(mockUserService.updateUser).toHaveBeenCalledTimes(1);
      expect(mockUserService.updateUser).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        data: {
          status: Status.Blokir,
        },
        where: {
          id: randomId,
        },
      });
      expect(mockOmitObject).toHaveBeenCalled();
      expect(mockOmitObject).toHaveBeenCalledTimes(1);
      expect(mockOmitObject).toHaveBeenCalledWith(cloneUser, ['password']);
    });
  });

  describe('deleteUser', () => {
    it('should call deleteUser from UserService', async () => {
      // arrange
      mockUserService.deleteUser.mockResolvedValueOnce(user);

      // act
      await controller.deleteUser(randomId);

      // assert
      expect(mockUserService.deleteUser).toHaveBeenCalled();
      expect(mockUserService.deleteUser).toHaveBeenCalledTimes(1);
      expect(mockUserService.deleteUser).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        where: {
          id: randomId,
        },
      });
      expect(mockOmitObject).toHaveBeenCalled();
      expect(mockOmitObject).toHaveBeenCalledTimes(1);
      expect(mockOmitObject).toHaveBeenCalledWith(user, ['password']);
    });
  });
});
