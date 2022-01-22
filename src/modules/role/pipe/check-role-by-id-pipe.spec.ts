import { Role } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { CheckRoleByIdPipe } from '.';
import { IRoleService } from '../interfaces';
import { NotFoundException } from '@nestjs/common';

describe('CheckRoleByIdPipe', () => {
  let pipe: CheckRoleByIdPipe;

  const roles: Role[] = [
    {
      id: randomString(36),
      namaRole: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockRoleService = {
    role: jest.fn(),
  };

  beforeEach(() => {
    pipe = new CheckRoleByIdPipe(mockRoleService as unknown as IRoleService);
  });

  afterEach(() => {
    mockRoleService.role.mockClear();
  });

  it('should return the value when role is found', async () => {
    // arrange
    mockRoleService.role.mockImplementationOnce((args) =>
      roles.find((role) => role.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(roles[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(roles[0].id);
    expect(mockRoleService.role).toHaveBeenCalled();
    expect(mockRoleService.role).toHaveBeenCalledTimes(1);
    expect(mockRoleService.role).toHaveBeenCalledWith({
      where: {
        id: roles[0].id,
      },
    });
  });

  it('should throw NotFoundException when role is not found', async () => {
    // arrange
    mockRoleService.role.mockImplementationOnce((args) =>
      roles.find((role) => role.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockRoleService.role).toHaveBeenCalled();
    expect(mockRoleService.role).toHaveBeenCalledTimes(1);
    expect(mockRoleService.role).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
