import { Test, TestingModule } from '@nestjs/testing';
import { KapasitasAntrian } from '@prisma/client';
import { StatusPeriksa } from '../../common/enums';
import { randomString } from '../../common/functions';
import { JadwalPraktekModule } from '../jadwal-praktek';
import {
  KapasitasAntrianModule,
  KapasitasAntrianService,
} from '../kapasitas-antrian';
import { PrismaModule } from '../prisma';
import { PasienAntrianController } from './pasien-antrian.controller';
import { PasienAntrianService } from './pasien-antrian.service';

describe('PasienAntrianController', () => {
  let controller: PasienAntrianController;

  const mockPasienAntrianService = {
    createPasienAntrian: jest.fn(),
    pasienAntrian: jest.fn(),
    pasienAntrians: jest.fn(),
    updatePasienAntrian: jest.fn(),
    deletePasienAntrian: jest.fn(),
    generateNomorUrut: jest.fn(),
  };

  const mockKapasitasAntrianService = {
    kapasitasAntrian: jest.fn(),
  };

  const pasienId = randomString(36);

  const jadwalPraktekId = randomString(36);

  const tgl = new Date(2022, 3, 7);

  const id = randomString(36);

  const kapasitasAntrian: KapasitasAntrian = {
    id: randomString(36),
    kuota: 40,
    jadwalPraktekId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, KapasitasAntrianModule, JadwalPraktekModule],
      providers: [
        {
          provide: PasienAntrianService,
          useValue: mockPasienAntrianService,
        },
      ],
      controllers: [PasienAntrianController],
    })
      .overrideProvider(KapasitasAntrianService)
      .useValue(mockKapasitasAntrianService)
      .compile();

    controller = module.get<PasienAntrianController>(PasienAntrianController);
  });

  afterEach(() => {
    for (const key in mockPasienAntrianService) {
      mockPasienAntrianService[key].mockClear();
    }

    for (const key in mockKapasitasAntrianService) {
      mockKapasitasAntrianService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPasienAntrian', () => {
    it('should call createPasienAntrian from PasienAntrianService', async () => {
      // act
      await controller.createPasienAntrian({
        nomorUrut: 1,
        status: StatusPeriksa.BP,
        hari: 'senin',
        tgl,
        pasienId,
        jadwalPraktekId,
      });

      // assert
      expect(mockPasienAntrianService.createPasienAntrian).toHaveBeenCalled();
      expect(
        mockPasienAntrianService.createPasienAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(mockPasienAntrianService.createPasienAntrian).toHaveBeenCalledWith(
        {
          data: {
            nomorUrut: 1,
            status: 'BP',
            hari: 'senin',
            tgl,
            pasien: {
              connect: {
                id: pasienId,
              },
            },
            jadwalPraktek: {
              connect: {
                id: jadwalPraktekId,
              },
            },
          },
        },
      );
    });
  });

  describe('generateNomorUrut', () => {
    it('should call generateNomorUrut from PasienAntrianService', async () => {
      // arrange
      mockKapasitasAntrianService.kapasitasAntrian.mockResolvedValueOnce(
        kapasitasAntrian,
      );

      // act
      await controller.generateNomorUrut(jadwalPraktekId);

      // assert
      expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.kapasitasAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledWith(
        {
          where: {
            jadwalPraktekId,
          },
        },
      );
      expect(mockPasienAntrianService.generateNomorUrut).toHaveBeenCalled();
      expect(mockPasienAntrianService.generateNomorUrut).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPasienAntrianService.generateNomorUrut).toHaveBeenCalledWith({
        input: {
          maxQuota: kapasitasAntrian.kuota,
        },
      });
    });
  });

  describe('pasienAntrian', () => {
    it('should call pasienAntrian from PasienAntrianService', async () => {
      // act
      controller.pasienAntrian(id);

      // assert
      expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalled();
      expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledTimes(1);
      expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('pasienAntrians', () => {
    it('should call pasienAntrians from PasienAntrianService', async () => {
      // act
      controller.pasienAntrians({
        skip: 0,
        take: 100,
        order: [
          {
            nomorUrut: 'asc',
          },
        ],
      });

      // assert
      expect(mockPasienAntrianService.pasienAntrians).toHaveBeenCalled();
      expect(mockPasienAntrianService.pasienAntrians).toHaveBeenCalledTimes(1);
      expect(mockPasienAntrianService.pasienAntrians).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            nomorUrut: 'asc',
          },
        ],
      });
    });
  });

  describe('updatePasienAntrian', () => {
    it('should call updatePasienAntrian from PasienAntrianService', async () => {
      // act
      controller.updatePasienAntrian(id, {
        nomorUrut: 2,
      });

      // assert
      expect(mockPasienAntrianService.updatePasienAntrian).toHaveBeenCalled();
      expect(
        mockPasienAntrianService.updatePasienAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(mockPasienAntrianService.updatePasienAntrian).toHaveBeenCalledWith(
        {
          data: {
            nomorUrut: 2,
          },
          where: {
            id,
          },
        },
      );
    });
  });

  describe('deletePasienAntrian', () => {
    it('should call deletePasienAntrian from PasienAntrianService', async () => {
      // act
      controller.deletePasienAntrian(id);

      // assert
      expect(mockPasienAntrianService.deletePasienAntrian).toHaveBeenCalled();
      expect(
        mockPasienAntrianService.deletePasienAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(mockPasienAntrianService.deletePasienAntrian).toHaveBeenCalledWith(
        {
          where: {
            id,
          },
        },
      );
    });
  });
});
