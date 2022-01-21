import { Test, TestingModule } from '@nestjs/testing';
import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientUnknownRequestError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { IRoleService } from './interfaces';
import { RoleService } from './role.service';

describe('RoleService', () => {
  let service: IRoleService;

  const mockPrismaService = {
    role: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const role: Role = {
    id: randomString(36),
    namaRole: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const roles: Role[] = [
    role,
    {
      id: randomString(36),
      namaRole: 'staff',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [RoleService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<IRoleService>(RoleService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.role) {
      mockPrismaService.role[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createRole', () => {
    it('should create and return created role', async () => {
      // arrange
      mockPrismaService.role.create.mockResolvedValueOnce(role);

      // act
      const testResult = await service.createRole({
        data: {
          namaRole: role.namaRole,
        },
      });

      // assert
      expect(testResult).toMatchObject(role);
    });

    it('should not create role when role already exists', async () => {
      // arrange
      mockPrismaService.role.create.mockImplementationOnce((args) => {
        if (args.data.namaRole === role.namaRole) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the role.namaRole',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createRole({
        data: {
          namaRole: role.namaRole,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
    });

    it('should not create role when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.role.create.mockImplementationOnce((args) => {
        if (args.data.namaRole.length > 45) {
          throw new PrismaClientUnknownRequestError(
            `"The provided value for the column is too long for the column's type. Column: role.namaRole"`,
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createRole({
        data: {
          namaRole: randomString(50),
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
    });
  });

  describe('role', () => {
    it('should return role when role with given argument is found', async () => {
      // arrange
      mockPrismaService.role.findUnique.mockImplementationOnce((args) =>
        roles.find((role) => role.id === args.where.id),
      );

      // act
      const testResult = await service.role({
        where: {
          id: role.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(role);
    });

    it('should return undefined when role with given argument is not found', async () => {
      // arrange
      mockPrismaService.role.findUnique.mockImplementationOnce((args) =>
        roles.find((role) => role.id === args.where.id),
      );

      // act
      const testResult = await service.role({
        where: {
          id: randomString(36),
        },
      });

      // assert
      expect(testResult).toBeUndefined();
    });
  });

  describe('roles', () => {
    it('should return list of roles', async () => {
      // arrange
      mockPrismaService.role.findMany.mockResolvedValueOnce(roles);

      // act
      const testResult = await service.roles({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual(roles);
    });

    it('should return empty array when no roles found in database', async () => {
      // arrange
      mockPrismaService.role.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.roles({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
    });
  });

  describe('updateRole', () => {
    it('should update and return updated role', async () => {
      // arrange
      const updatedData = {
        namaRole: 'staff',
      };

      const updatedRole = role;

      updatedData.namaRole = updatedData.namaRole;

      mockPrismaService.role.update.mockResolvedValueOnce(updatedRole);

      // act
      const testResult = await service.updateRole({
        data: {
          namaRole: updatedData.namaRole,
        },
        where: {
          id: updatedRole.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedRole);
    });

    it('should not update role when role name to be updated already exists', async () => {
      // arrange
      mockPrismaService.role.create.mockImplementationOnce((args) => {
        if (roles.find((role) => role.namaRole === args.data.namaRole)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the role.namaRole',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createRole({
        data: {
          namaRole: 'staff',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
    });
  });

  it('should not update role when encounter unexpected error', async () => {
    // arrange
    mockPrismaService.role.create.mockImplementationOnce((args) => {
      if (args.data.namaRole.length > 45) {
        throw new PrismaClientUnknownRequestError(
          `"The provided value for the column is too long for the column's type. Column: role.namaRole"`,
          '3.8.1',
        );
      }
    });

    // act
    const testResult = service.createRole({
      data: {
        namaRole: randomString(50),
      },
    });

    // assert
    await expect(testResult).rejects.toThrowError(InternalServerErrorException);
  });

  describe('deleteRole', () => {
    it('should delete and return deleted role', async () => {
      // arrange
      mockPrismaService.role.delete.mockImplementationOnce((args) => {
        const index = roles.findIndex((role) => role.id === args.where.id);

        if (index > -1) {
          const deletedRole = roles[index];

          roles.splice(index, 1);

          return deletedRole;
        }
      });

      // act
      const testResult = await service.deleteRole({
        where: {
          id: role.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(role);
    });

    it('should not delete and return undefined when role is not found', async () => {
      // arrange
      mockPrismaService.role.delete.mockImplementationOnce((args) => {
        const index = roles.findIndex((role) => role.id === args.where.id);

        if (index > -1) {
          const deletedRole = roles[index];

          roles.splice(index, 1);

          return deletedRole;
        }
      });

      // act
      const testResult = await service.deleteRole({
        where: {
          id: role.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
    });
  });
});
