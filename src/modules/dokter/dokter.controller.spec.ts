import { Test, TestingModule } from '@nestjs/testing';
import { Agama } from '../../common/enums';
import { randomString } from '../../common/functions';
import { UserModule, UserService } from '../user';
import { DokterController } from './dokter.controller';
import { DokterService } from './dokter.service';

describe('DokterController', () => {
  let controller: DokterController;

  const mockUSerService = {
    hashPassword: jest.fn(),
  };

  const mockDokterService = {
    createDokter: jest.fn(),
    dokter: jest.fn(),
    dokters: jest.fn(),
    updateDokter: jest.fn(),
    deleteDokter: jest.fn(),
  };

  const randomId = randomString(36);

  const spesialisId = randomString(36);

  const poliklinikId = randomString(36);

  const fakeHashPassword =
    '$2b$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [UserModule],
      providers: [
        {
          provide: DokterService,
          useValue: mockDokterService,
        },
      ],
      controllers: [DokterController],
    })
      .overrideProvider(UserService)
      .useValue(mockUSerService)
      .compile();

    controller = module.get<DokterController>(DokterController);
  });

  afterEach(() => {
    for (const key in mockUSerService) {
      mockUSerService[key].mockClear();
    }

    for (const key in mockDokterService) {
      mockDokterService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createDokter', () => {
    it('should call createDokter from DokterService', async () => {
      // arrange
      mockUSerService.hashPassword.mockResolvedValueOnce(fakeHashPassword);

      // act
      await controller.createDokter({
        nip: '0123456789012345',
        spesialisId,
        poliklinikId,
        agama: Agama.ISLAM,
        asal: 'jayapura',
        email: 'example@mail.com',
        golDarah: 'A',
        jenisKelamin: 'L',
        namaLengkap: 'example',
        noTelp: '081392515999',
        pendidikan: undefined,
        photo: 'https://picsum.photos/200',
        suku: 'jawa',
        tempatLahir: 'jayapura',
        tglLahir: new Date(1980, 7, 3),
        password: 'secret',
      });

      // assert
      expect(mockDokterService.createDokter).toHaveBeenCalled();
      expect(mockDokterService.createDokter).toHaveBeenCalledTimes(1);
      expect(mockDokterService.createDokter).toHaveBeenCalledWith({
        data: {
          spesialis: {
            connect: {
              id: spesialisId,
            },
          },
          poliklinik: {
            connect: {
              id: poliklinikId,
            },
          },
          user: {
            create: {
              username: '0123456789012345',
              password: fakeHashPassword,
              role: {
                connectOrCreate: {
                  create: {
                    namaRole: 'dokter',
                  },
                  where: {
                    namaRole: 'dokter',
                  },
                },
              },
            },
          },
          agama: Agama.ISLAM,
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });
    });
  });

  describe('dokter', () => {
    it('should call dokter from DokterService', async () => {
      // act
      await controller.dokter(randomId);

      // assert
      expect(mockDokterService.dokter).toHaveBeenCalled();
      expect(mockDokterService.dokter).toHaveBeenCalledTimes(1);
      expect(mockDokterService.dokter).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('dokters', () => {
    it('should call dokters from DokterService', async () => {
      // act
      await controller.dokters({
        skip: 0,
        take: 100,
        order: [
          {
            nip: 'desc',
          },
        ],
      });

      // assert
      expect(mockDokterService.dokters).toHaveBeenCalled();
      expect(mockDokterService.dokters).toHaveBeenCalledTimes(1);
      expect(mockDokterService.dokters).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            nip: 'desc',
          },
        ],
      });
    });
  });

  describe('updateDokter', () => {
    it('should call updateDokter from DokterService', async () => {
      // act
      await controller.updateDokter(randomId, {
        noTelp: '081392515990',
      });

      // assert
      expect(mockDokterService.updateDokter).toHaveBeenCalled();
      expect(mockDokterService.updateDokter).toHaveBeenCalledTimes(1);
      expect(mockDokterService.updateDokter).toHaveBeenCalledWith({
        data: {
          noTelp: '081392515990',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deleteDokter', () => {
    it('should call deleteDokter from DokterService', async () => {
      // act
      await controller.deleteDokter(randomId);

      // assert
      expect(mockDokterService.deleteDokter).toHaveBeenCalled();
      expect(mockDokterService.deleteDokter).toHaveBeenCalledTimes(1);
      expect(mockDokterService.deleteDokter).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });
});
