const mockAbilityBuilder = {
  can: jest.fn(),
  cannot: jest.fn(),
  build: jest.fn(),
};

import { User, Role } from '@prisma/client';
import { Action } from '../../common/enums';
import { randomString } from '../../common/functions';
import { PrismaService } from '../prisma';
import { CaslAbilityFactory } from './casl-ability.factory';

jest.mock('@casl/ability', () => {
  const actualModule = jest.requireActual('@casl/ability');
  return {
    ...actualModule,
    AbilityBuilder: jest.fn().mockImplementation((_) => mockAbilityBuilder),
  };
});

describe('CaslAbilityFactory', () => {
  let caslAblitiyFactory: CaslAbilityFactory;

  const mockPrismaService = {
      role: {
        findUnique: jest.fn(),
      },
    },
    adminRole: Role = {
      id: randomString(36),
      namaRole: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    dokterRole: Role = {
      id: randomString(36),
      namaRole: 'dokter',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    pasienRole: Role = {
      id: randomString(36),
      namaRole: 'pasien',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    pasienAnakRole: Role = {
      id: randomString(36),
      namaRole: 'pasien-anak',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    baseUserData: Omit<User, 'roleId'> = {
      id: randomString(36),
      username: 'test',
      password: 'password',
      status: 'A',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

  beforeEach(() => {
    caslAblitiyFactory = new CaslAbilityFactory(
      mockPrismaService as unknown as PrismaService,
    );
  });

  afterEach(() => {
    mockPrismaService.role.findUnique.mockClear();
    mockAbilityBuilder.can.mockClear();
    mockAbilityBuilder.cannot.mockClear();
    mockAbilityBuilder.build.mockClear();
  });

  it('should be defined', () => {
    expect(caslAblitiyFactory).toBeDefined();
  });

  describe('defineAbility', () => {
    it('should build appropriate ability for admin', async () => {
      // arrange
      const user: User = {
        ...baseUserData,
        roleId: adminRole.id,
      };

      mockPrismaService.role.findUnique.mockResolvedValueOnce(adminRole);

      // act
      await caslAblitiyFactory.defineAbility(user);

      // assert
      expect(mockPrismaService.role.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledWith({
        where: {
          id: user.roleId,
        },
      });
      expect(mockAbilityBuilder.can).toHaveBeenCalled();
      expect(mockAbilityBuilder.can).toHaveBeenCalledTimes(14);
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        1,
        Action.Manage,
        'Role',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        2,
        Action.Manage,
        'User',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        3,
        Action.Manage,
        'Spesialis',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        4,
        Action.Manage,
        'Poliklinik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        5,
        Action.Manage,
        'Dokter',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        6,
        Action.Manage,
        'JadwalPraktek',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        7,
        Action.Manage,
        'KapasitasAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        8,
        Action.Manage,
        'Distrik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        9,
        Action.Manage,
        'Alamat',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        10,
        Action.Manage,
        'Pasien',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        11,
        Action.Manage,
        'PasienAnak',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        12,
        Action.Manage,
        'PasienAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        13,
        Action.Manage,
        'AccessToken',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        14,
        Action.Manage,
        'RefreshToken',
      );
      expect(mockAbilityBuilder.cannot).not.toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalledTimes(1);
    });

    it('should build appropriate ability for dokter', async () => {
      const user: User = {
        ...baseUserData,
        roleId: dokterRole.id,
      };

      mockPrismaService.role.findUnique.mockResolvedValueOnce(dokterRole);

      // act
      await caslAblitiyFactory.defineAbility(user);

      // assert
      expect(mockPrismaService.role.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledWith({
        where: {
          id: user.roleId,
        },
      });
      expect(mockAbilityBuilder.can).toHaveBeenCalled();
      expect(mockAbilityBuilder.can).toHaveBeenCalledTimes(14);
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        1,
        Action.Read,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        2,
        Action.Update,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        3,
        Action.Read,
        'Spesialis',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        4,
        Action.Read,
        'Poliklinik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        5,
        Action.Read,
        'Dokter',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        6,
        Action.Update,
        'Dokter',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        7,
        Action.Read,
        'JadwalPraktek',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        8,
        Action.Read,
        'KapasitasAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        9,
        Action.Read,
        'Pasien',
        {
          pasienAntrians: {
            every: {
              jadwalPraktek: {
                dokter: {
                  user: {
                    id: user.id,
                  },
                },
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        10,
        Action.Read,
        'PasienAnak',
        {
          pasienAntrians: {
            every: {
              jadwalPraktek: {
                dokter: {
                  user: {
                    id: user.id,
                  },
                },
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        11,
        Action.Read,
        'PasienAntrian',
        {
          jadwalPraktek: {
            dokter: {
              user: {
                id: user.id,
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        12,
        Action.Manage,
        'ResepObat',
        {
          hasilPeriksa: {
            pasienAntrian: {
              jadwalPraktek: {
                dokter: {
                  user: {
                    id: user.id,
                  },
                },
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        13,
        Action.Manage,
        'Diagnosa',
        {
          hasilPeriksa: {
            pasienAntrian: {
              jadwalPraktek: {
                dokter: {
                  user: {
                    id: user.id,
                  },
                },
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        14,
        Action.Manage,
        'HasilPeriksa',
        {
          pasienAntrian: {
            jadwalPraktek: {
              dokter: {
                user: {
                  id: user.id,
                },
              },
            },
          },
        },
      );
      expect(mockAbilityBuilder.cannot).not.toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalledTimes(1);
    });

    it('should build appropriate ability for pasien', async () => {
      const user: User = {
        ...baseUserData,
        roleId: pasienRole.id,
      };

      mockPrismaService.role.findUnique.mockResolvedValueOnce(pasienRole);

      // act
      await caslAblitiyFactory.defineAbility(user);

      // assert
      expect(mockPrismaService.role.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledWith({
        where: {
          id: user.roleId,
        },
      });
      expect(mockAbilityBuilder.can).toHaveBeenCalled();
      expect(mockAbilityBuilder.can).toHaveBeenCalledTimes(19);
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        1,
        Action.Read,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        2,
        Action.Update,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        3,
        Action.Read,
        'Spesialis',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        4,
        Action.Read,
        'Poliklinik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        5,
        Action.Read,
        'Dokter',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        6,
        Action.Read,
        'JadwalPraktek',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        7,
        Action.Read,
        'KapasitasAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        8,
        Action.Read,
        'Distrik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        9,
        Action.Read,
        'Kampung',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        10,
        Action.Manage,
        'Alamat',
        {
          pasien: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        11,
        Action.Read,
        'Pasien',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        12,
        Action.Update,
        'Pasien',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        13,
        Action.Create,
        'PasienAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        14,
        Action.Read,
        'PasienAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        15,
        Action.Update,
        'PasienAntrian',
        {
          pasien: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        16,
        Action.Delete,
        'PasienAntrian',
        {
          pasien: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        17,
        Action.Read,
        'ResepObat',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        18,
        Action.Read,
        'Diagnosa',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        19,
        Action.Read,
        'HasilPeriksa',
      );
      expect(mockAbilityBuilder.cannot).not.toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalledTimes(1);
    });

    it('should build appropriate ability for pasien anak', async () => {
      const user: User = {
        ...baseUserData,
        roleId: pasienAnakRole.id,
      };

      mockPrismaService.role.findUnique.mockResolvedValueOnce(pasienAnakRole);

      // act
      await caslAblitiyFactory.defineAbility(user);

      // assert
      expect(mockPrismaService.role.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.role.findUnique).toHaveBeenCalledWith({
        where: {
          id: user.roleId,
        },
      });
      expect(mockAbilityBuilder.can).toHaveBeenCalled();
      expect(mockAbilityBuilder.can).toHaveBeenCalledTimes(19);
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        1,
        Action.Read,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        2,
        Action.Update,
        'User',
        {
          id: user.id,
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        3,
        Action.Read,
        'Spesialis',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        4,
        Action.Read,
        'Poliklinik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        5,
        Action.Read,
        'Dokter',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        6,
        Action.Read,
        'JadwalPraktek',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        7,
        Action.Read,
        'KapasitasAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        8,
        Action.Read,
        'Distrik',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        9,
        Action.Read,
        'Kampung',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        10,
        Action.Manage,
        'Alamat',
        {
          pasienAnak: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        11,
        Action.Read,
        'PasienAnak',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        12,
        Action.Update,
        'PasienAnak',
        {
          user: {
            id: user.id,
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        13,
        Action.Create,
        'PasienAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        14,
        Action.Read,
        'PasienAntrian',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        15,
        Action.Update,
        'PasienAntrian',
        {
          pasienAnak: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        16,
        Action.Delete,
        'PasienAntrian',
        {
          pasienAnak: {
            user: {
              id: user.id,
            },
          },
        },
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        17,
        Action.Read,
        'ResepObat',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        18,
        Action.Read,
        'Diagnosa',
      );
      expect(mockAbilityBuilder.can).toHaveBeenNthCalledWith(
        19,
        Action.Read,
        'HasilPeriksa',
      );
      expect(mockAbilityBuilder.cannot).not.toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalled();
      expect(mockAbilityBuilder.build).toHaveBeenCalledTimes(1);
    });
  });
});
