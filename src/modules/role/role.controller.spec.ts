import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { RoleController } from './role.controller';
import { RoleService } from './role.service';

describe('RoleController', () => {
  let controller: RoleController;

  const mockRoleService = {
    createRole: jest.fn(),
    role: jest.fn(),
    roles: jest.fn(),
    updateRole: jest.fn(),
    deleteRole: jest.fn(),
  };

  const randomId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleController],
      providers: [RoleService],
    })
      .overrideProvider(RoleService)
      .useValue(mockRoleService)
      .compile();

    controller = module.get<RoleController>(RoleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createRole', () => {
    it('should call createRole from RoleService', async () => {
      // act
      await controller.createRole({ namaRole: 'admin' });

      // assert
      expect(mockRoleService.createRole).toHaveBeenCalled();
      expect(mockRoleService.createRole).toHaveBeenCalledTimes(1);
      expect(mockRoleService.createRole).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        data: {
          namaRole: 'admin',
        },
      });
    });
  });

  describe('role', () => {
    it('should call role from RoleService', async () => {
      // act
      await controller.role(randomId);

      // assert
      expect(mockRoleService.role).toHaveBeenCalled();
      expect(mockRoleService.role).toHaveBeenCalledTimes(1);
      expect(mockRoleService.role).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        rejectOnNotFound: undefined,
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('roles', () => {
    it('should call roles from RoleService', async () => {
      // act
      await controller.roles({
        skip: 0,
        take: 100,
        order: [
          {
            namaRole: 'asc',
          },
        ],
      });

      // assert
      expect(mockRoleService.roles).toHaveBeenCalled();
      expect(mockRoleService.roles).toHaveBeenCalledTimes(1);
      expect(mockRoleService.roles).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        where: undefined,
        cursor: undefined,
        distinct: undefined,
        orderBy: [
          {
            namaRole: 'asc',
          },
        ],
        skip: 0,
        take: 100,
      });
    });
  });

  describe('updateRole', () => {
    it('should call updateRole from RoleService', async () => {
      // act
      await controller.updateRole(randomId, { namaRole: 'staff' });

      // assert
      expect(mockRoleService.updateRole).toHaveBeenCalled();
      expect(mockRoleService.updateRole).toHaveBeenCalledTimes(1);
      expect(mockRoleService.updateRole).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        data: {
          namaRole: 'staff',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deleteRole', () => {
    it('should call deleteRole from RoleService', async () => {
      // act
      await controller.deleteRole(randomId);

      // assert
      expect(mockRoleService.deleteRole).toHaveBeenCalled();
      expect(mockRoleService.deleteRole).toHaveBeenCalledTimes(1);
      expect(mockRoleService.deleteRole).toHaveBeenCalledWith({
        select: undefined,
        include: undefined,
        where: {
          id: randomId,
        },
      });
    });
  });
});
