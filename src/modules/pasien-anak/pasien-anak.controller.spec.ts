import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { PasienAnakService } from './pasien-anak.service';
import { JenisKelamin, Agama, GolonganDarah } from '../../common/enums';
import { PasienAnakController } from './pasien-anak.controller';
import { UserModule, UserService } from '../user';

describe('PasienController', () => {
  let controller: PasienAnakController;

  const mockPasienAnakService = {
    createPasienAnak: jest.fn(),
    pasienAnak: jest.fn(),
    pasienAnaks: jest.fn(),
    updatePasienAnak: jest.fn(),
    deletePasienAnak: jest.fn(),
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
          provide: PasienAnakService,
          useValue: mockPasienAnakService,
        },
      ],
      controllers: [PasienAnakController],
    })
      .overrideProvider(UserService)
      .useValue(mockUserService)
      .compile();

    controller = module.get<PasienAnakController>(PasienAnakController);
  });

  afterEach(() => {
    for (const key in mockPasienAnakService) {
      mockPasienAnakService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPasienAnak', () => {
    it('should call createPasienAnak from PasienAnakService', async () => {
      // arrange
      mockPasienAnakService.generateRegistrationNumber.mockResolvedValue(
        'YWR-001',
      );
      mockUserService.hashPassword.mockResolvedValue(
        '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa',
      );

      // act
      await controller.createPasienAnak({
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
        namaWali: 'example',
      });

      // assert
      expect(mockPasienAnakService.createPasienAnak).toHaveBeenCalled();
      expect(mockPasienAnakService.createPasienAnak).toHaveBeenCalledTimes(1);
      expect(mockPasienAnakService.createPasienAnak).toHaveBeenCalledWith({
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
          namaWali: 'example',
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
      expect(
        mockPasienAnakService.generateRegistrationNumber,
      ).toHaveBeenCalled();
      expect(
        mockPasienAnakService.generateRegistrationNumber,
      ).toHaveBeenCalledTimes(1);
    });
  });

  describe('pasienAnak', () => {
    it('should call pasienAnak from PasienAnakService', async () => {
      // act
      await controller.pasienAnak(randomId);

      // assert
      expect(mockPasienAnakService.pasienAnak).toHaveBeenCalled();
      expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledTimes(1);
      expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('pasienAnaks', () => {
    it('should call pasienAnaks from PasienAnakService', async () => {
      // act
      await controller.pasienAnaks({
        skip: 0,
        take: 100,
        order: [
          {
            nik: 'desc',
          },
        ],
      });

      // assert
      expect(mockPasienAnakService.pasienAnaks).toHaveBeenCalled();
      expect(mockPasienAnakService.pasienAnaks).toHaveBeenCalledTimes(1);
      expect(mockPasienAnakService.pasienAnaks).toHaveBeenCalledWith({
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

  describe('updatePasienAnak', () => {
    it('should call updatePasienAnak from PasienAnakService', async () => {
      // act
      await controller.updatePasienAnak(randomId, {
        noTelp: '081392515999',
      });

      // assert
      expect(mockPasienAnakService.updatePasienAnak).toHaveBeenCalled();
      expect(mockPasienAnakService.updatePasienAnak).toHaveBeenCalledTimes(1);
      expect(mockPasienAnakService.updatePasienAnak).toHaveBeenCalledWith({
        data: {
          noTelp: '081392515999',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deletePasienAnak', () => {
    it('should call deletePasienAnak from PasienAnakService', async () => {
      // act
      await controller.deletePasienAnak(randomId);

      // assert
      expect(mockPasienAnakService.deletePasienAnak).toHaveBeenCalled();
      expect(mockPasienAnakService.deletePasienAnak).toHaveBeenCalledTimes(1);
      expect(mockPasienAnakService.deletePasienAnak).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });
});
