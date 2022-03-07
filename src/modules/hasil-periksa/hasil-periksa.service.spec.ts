import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { HasilPeriksa } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { HasilPeriksaService } from './hasil-periksa.service';

describe('HasilPeriksaService', () => {
  let service: HasilPeriksaService;

  const mockPrismaService = {
      hasilPeriksa: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    },
    createdAt = new Date(),
    updatedAt = new Date(),
    pasienAntrianIds = [randomString(36), randomString(36)],
    hasilPeriksa: HasilPeriksa = {
      id: randomString(36),
      catatanDokter: 'Istirahat yang cukup',
      pasienAntrianId: pasienAntrianIds[0],
      createdAt,
      updatedAt,
    },
    hasilPeriksas: HasilPeriksa[] = [
      hasilPeriksa,
      {
        id: randomString(36),
        catatanDokter: 'Istirahat yang cukup',
        pasienAntrianId: pasienAntrianIds[1],
        createdAt,
        updatedAt,
      },
    ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [HasilPeriksaService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<HasilPeriksaService>(HasilPeriksaService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.hasilPeriksa) {
      mockPrismaService.hasilPeriksa[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createHasilPeriksa', () => {
    it('should create and return created hasil periksa', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.create.mockResolvedValueOnce(hasilPeriksa);

      // act
      const testResult = await service.createHasilPeriksa({
        data: {
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrian: {
            connect: {
              id: pasienAntrianIds[0],
            },
          },
        },
      });

      // assert
      expect(testResult).toMatchObject(hasilPeriksa);
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalledWith({
        data: {
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrian: {
            connect: {
              id: pasienAntrianIds[0],
            },
          },
        },
      });
    });

    it('should not create hasil periksa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createHasilPeriksa({
        data: {
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrian: {
            connect: {
              id: pasienAntrianIds[0],
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.create).toHaveBeenCalledWith({
        data: {
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrian: {
            connect: {
              id: pasienAntrianIds[0],
            },
          },
        },
      });
    });
  });

  describe('hasilPeriksa', () => {
    it('should return hasil periksa when hasil periksa with given argument is found', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.findUnique.mockImplementationOnce((args) =>
        hasilPeriksas.find((hasilPeriksa) => hasilPeriksa.id === args.where.id),
      );

      // act
      const testResult = await service.hasilPeriksa({
        where: {
          id: hasilPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(hasilPeriksa);
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalledWith({
        where: {
          id: hasilPeriksa.id,
        },
      });
    });

    it('should return undefined when hasil periksa with given argument is not found', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.findUnique.mockImplementationOnce((args) =>
        hasilPeriksas.find((hasilPeriksa) => hasilPeriksa.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.hasilPeriksa({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.hasilPeriksa.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('hasilPeriksas', () => {
    it('should return list of hasil periksa', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.findMany.mockResolvedValueOnce(
        hasilPeriksas,
      );

      // act
      const testResult = await service.hasilPeriksas({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(hasilPeriksas);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(hasilPeriksas.length);
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no hasil periksa found in database', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.hasilPeriksas({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(hasilPeriksas.length);
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateHasilPeriksa', () => {
    it('should update and return updated hasil periksa', async () => {
      // arrange
      const updateData = {
        catatanDokter: 'Minum air putih yang cukup',
      };

      const updatedHasilPeriksa = hasilPeriksa;

      updatedHasilPeriksa.catatanDokter = updateData.catatanDokter;

      mockPrismaService.hasilPeriksa.update.mockResolvedValueOnce(
        updatedHasilPeriksa,
      );

      // act
      const testResult = await service.updateHasilPeriksa({
        data: {
          catatanDokter: updatedHasilPeriksa.catatanDokter,
        },
        where: {
          id: updatedHasilPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedHasilPeriksa);
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalledWith({
        data: {
          catatanDokter: updatedHasilPeriksa.catatanDokter,
        },
        where: {
          id: updatedHasilPeriksa.id,
        },
      });
    });
    it('should not update hasil periksa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateHasilPeriksa({
        data: {
          catatanDokter: 'Minum air putih yang cukup',
        },
        where: {
          id: hasilPeriksa.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.update).toHaveBeenCalledWith({
        data: {
          catatanDokter: 'Minum air putih yang cukup',
        },
        where: {
          id: hasilPeriksa.id,
        },
      });
    });
  });

  describe('deleteHasilPeriksa', () => {
    it('should delete and return deleted hasil periksa', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.delete.mockImplementationOnce((args) => {
        const index = hasilPeriksas.findIndex(
          (hasilPeriksa) => hasilPeriksa.id === args.where.id,
        );

        if (index > -1) {
          const deletedHasilPeriksa = hasilPeriksas[index];

          hasilPeriksas.splice(index, 1);

          return deletedHasilPeriksa;
        }
      });

      // act
      const testResult = await service.deleteHasilPeriksa({
        where: {
          id: hasilPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(hasilPeriksa);
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalledWith({
        where: {
          id: hasilPeriksa.id,
        },
      });
    });

    it('should not delete and return undefined when hasil periksa is not found', async () => {
      // arrange
      mockPrismaService.hasilPeriksa.delete.mockImplementationOnce((args) => {
        const index = hasilPeriksas.findIndex(
          (hasilPeriksa) => hasilPeriksa.id === args.where.id,
        );

        if (index > -1) {
          const deletedHasilPeriksa = hasilPeriksas[index];

          hasilPeriksas.splice(index, 1);

          return deletedHasilPeriksa;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteHasilPeriksa({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalled();
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.hasilPeriksa.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
