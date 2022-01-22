import { NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IUserService } from '../interfaces';
import { CheckUserByIdPipe } from './check-user-by-id.pipe';

describe('CheckUserByIdPipe', () => {
  let pipe: CheckUserByIdPipe;

  const users: User[] = [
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

  const mockUserService = {
    user: jest.fn(),
  };

  beforeEach(() => {
    pipe = new CheckUserByIdPipe(mockUserService as unknown as IUserService);
  });

  afterEach(() => {
    mockUserService.user.mockClear();
  });

  it('should return the value when user is found', async () => {
    // arrange
    mockUserService.user.mockImplementationOnce((args) =>
      users.find((user) => user.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(users[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(users[0].id);
    expect(mockUserService.user).toHaveBeenCalled();
    expect(mockUserService.user).toHaveBeenCalledTimes(1);
    expect(mockUserService.user).toHaveBeenCalledWith({
      where: {
        id: users[0].id,
      },
    });
  });

  it('should throw NotFoundException when user is not found', async () => {
    // arrange
    mockUserService.user.mockImplementationOnce((args) =>
      users.find((user) => user.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockUserService.user).toHaveBeenCalled();
    expect(mockUserService.user).toHaveBeenCalledTimes(1);
    expect(mockUserService.user).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
