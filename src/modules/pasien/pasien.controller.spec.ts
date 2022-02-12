import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { PasienService } from '.';
import { JenisKelamin, Agama, GolonganDarah } from '../../common/enums';
import { PasienController } from './pasien.controller';
import { UserModule, UserService } from '../user';

describe('PasienController', () => {
  let controller: PasienController;

  const mockPasienService = {
    createPasien: jest.fn(),
    pasien: jest.fn(),
    pasiens: jest.fn(),
    updatePasien: jest.fn(),
    deletePasien: jest.fn(),
    generateRegistrationNumber: jest.fn(),
  };

  const mockUserService = {
    hashPassword: jest.fn(),
  };

  const randomId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [UserModule],
      providers: [
        {
          provide: PasienService,
          useValue: mockPasienService,
        },
      ],
      controllers: [PasienController],
    })
      .overrideProvider(UserService)
      .useValue(mockUserService)
      .compile();

    controller = module.get<PasienController>(PasienController);
  });

  afterEach(() => {
    for (const key in mockPasienService) {
      mockPasienService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPasien', () => {
    it('should call createPasien from PasienService', async () => {
      // arrange
      mockPasienService.generateRegistrationNumber.mockResolvedValue('YWR-001');
      mockUserService.hashPassword.mockResolvedValue(
        '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
      );

      // act
      await controller.createPasien({
        nik: '12345678909876543',
        namaLengkap: 'triwibowo ridho permana',
        tempatLahir: 'jayapura',
        tglLahir: new Date(1998, 9, 19),
        jenisKelamin: JenisKelamin.L,
        agama: Agama.ISLAM,
        golDarah: GolonganDarah.A,
        email: 'test@mail.com',
        asal: 'jayapura',
        suku: 'jawa',
        pendidikan: 'S1',
        noTelp: '081312345678',
        photo: 'https://picsum.photos/200',
        namaAyah: 'example',
        namaIbu: 'example',
        namaIstri: null,
        namaSuami: null,
      });

      // assert
      expect(mockPasienService.createPasien).toHaveBeenCalled();
      expect(mockPasienService.createPasien).toHaveBeenCalledTimes(1);
      expect(mockPasienService.createPasien).toHaveBeenCalledWith({
        data: {
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1998, 9, 19),
          jenisKelamin: JenisKelamin.L,
          agama: Agama.ISLAM,
          golDarah: GolonganDarah.A,
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
          namaIstri: null,
          namaSuami: null,
          user: {
            create: {
              username: 'YWR-001',
              password:
                '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
              role: {
                connectOrCreate: {
                  create: {
                    namaRole: 'pasien',
                  },
                  where: {
                    namaRole: 'pasien',
                  },
                },
              },
            },
          },
        },
      });
      expect(mockPasienService.generateRegistrationNumber).toHaveBeenCalled();
      expect(
        mockPasienService.generateRegistrationNumber,
      ).toHaveBeenCalledTimes(1);
    });
  });

  describe('pasien', () => {
    it('should call pasien from PasienService', async () => {
      // act
      await controller.pasien(randomId);

      // assert
      expect(mockPasienService.pasien).toHaveBeenCalled();
      expect(mockPasienService.pasien).toHaveBeenCalledTimes(1);
      expect(mockPasienService.pasien).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('pasiens', () => {
    it('should call pasiens from PasienService', async () => {
      // act
      await controller.pasiens({
        skip: 0,
        take: 100,
        order: [
          {
            nik: 'desc',
          },
        ],
      });

      // assert
      expect(mockPasienService.pasiens).toHaveBeenCalled();
      expect(mockPasienService.pasiens).toHaveBeenCalledTimes(1);
      expect(mockPasienService.pasiens).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            nik: 'desc',
          },
        ],
      });
    });
  });

  describe('updatePasien', () => {
    it('should call updatePasien from PasienService', async () => {
      // act
      await controller.updatePasien(randomId, {
        noTelp: '081392515999',
      });

      // assert
      expect(mockPasienService.updatePasien).toHaveBeenCalled();
      expect(mockPasienService.updatePasien).toHaveBeenCalledTimes(1);
      expect(mockPasienService.updatePasien).toHaveBeenCalledWith({
        data: {
          noTelp: '081392515999',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deletePasien', () => {
    it('should call deletePasien from PasienService', async () => {
      // act
      await controller.deletePasien(randomId);

      // assert
      expect(mockPasienService.deletePasien).toHaveBeenCalled();
      expect(mockPasienService.deletePasien).toHaveBeenCalledTimes(1);
      expect(mockPasienService.deletePasien).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });
});
