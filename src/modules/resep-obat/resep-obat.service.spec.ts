import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ResepObat } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { ResepObatService } from './resep-obat.service';

describe('ResepObatService', () => {
  let service: ResepObatService;

  const mockPrismaService = {
      resepObat: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    },
    hasilPeriksaId = randomString(36),
    resepObat: ResepObat = {
      id: randomString(36),
      nama: 'example',
      anjuran: 3,
      pemakaian: '2x sebelum makan dan 1x sesudah makan',
      hasilPeriksaId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    resepObats: ResepObat[] = [resepObat];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [ResepObatService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<ResepObatService>(ResepObatService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.resepObat) {
      mockPrismaService.resepObat[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createResepObat', () => {
    it('should create and return created resepObat', async () => {
      // arrange
      mockPrismaService.resepObat.create.mockResolvedValueOnce(resepObat);

      // act
      const testResult = await service.createResepObat({
        data: {
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId,
        },
      });

      // assert
      expect(testResult).toMatchObject(resepObat);
      expect(mockPrismaService.resepObat.create).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.create).toHaveBeenCalledWith({
        data: {
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId,
        },
      });
    });

    it('should not create resep obat when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.resepObat.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createResepObat({
        data: {
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.resepObat.create).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.create).toHaveBeenCalledWith({
        data: {
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksaId,
        },
      });
    });
  });

  describe('resep obat', () => {
    it('should return resep obat when resep obat with given argument is found', async () => {
      // arrange
      mockPrismaService.resepObat.findUnique.mockImplementationOnce((args) =>
        resepObats.find((resepObat) => resepObat.id === args.where.id),
      );

      // act
      const testResult = await service.resepObat({
        where: {
          id: resepObat.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(resepObat);
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalledWith({
        where: {
          id: resepObat.id,
        },
      });
    });

    it('should return undefined when resep obat with given argument is not found', async () => {
      // arrange
      mockPrismaService.resepObat.findUnique.mockImplementationOnce((args) =>
        resepObats.find((resepObat) => resepObat.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.resepObat({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('resepObats', () => {
    it('should return list of resep obat', async () => {
      // arrange
      mockPrismaService.resepObat.findMany.mockResolvedValueOnce(resepObats);

      // act
      const testResult = await service.resepObats({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(resepObats);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(resepObats.length);
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no resep obat found in database', async () => {
      // arrange
      mockPrismaService.resepObat.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.resepObats({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(resepObats.length);
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateResepObat', () => {
    it('should update and return updated resep obat', async () => {
      // arrange
      const updateData = {
        nama: 'test',
      };

      const updatedResepObat = resepObat;

      updatedResepObat.nama = updateData.nama;

      mockPrismaService.resepObat.update.mockResolvedValueOnce(
        updatedResepObat,
      );

      // act
      const testResult = await service.updateResepObat({
        data: {
          nama: updatedResepObat.nama,
        },
        where: {
          id: updatedResepObat.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedResepObat);
      expect(mockPrismaService.resepObat.update).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.update).toHaveBeenCalledWith({
        data: {
          nama: updatedResepObat.nama,
        },
        where: {
          id: updatedResepObat.id,
        },
      });
    });
    it('should not update diagnosa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.resepObat.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateResepObat({
        data: {
          nama: 'test',
        },
        where: {
          id: resepObat.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.resepObat.update).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.update).toHaveBeenCalledWith({
        data: {
          nama: 'test',
        },
        where: {
          id: resepObat.id,
        },
      });
    });
  });

  describe('deleteResepObat', () => {
    it('should delete and return deleted resep obat', async () => {
      // arrange
      mockPrismaService.resepObat.delete.mockImplementationOnce((args) => {
        const index = resepObats.findIndex(
          (resepObat) => resepObat.id === args.where.id,
        );

        if (index > -1) {
          const deletedResepObat = resepObats[index];

          resepObats.splice(index, 1);

          return deletedResepObat;
        }
      });

      // act
      const testResult = await service.deleteResepObat({
        where: {
          id: resepObat.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(resepObat);
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalledWith({
        where: {
          id: resepObat.id,
        },
      });
    });

    it('should not delete and return undefined when resep obat is not found', async () => {
      // arrange
      mockPrismaService.resepObat.delete.mockImplementationOnce((args) => {
        const index = resepObats.findIndex(
          (resepObat) => resepObat.id === args.where.id,
        );

        if (index > -1) {
          const deletedResepObat = resepObats[index];

          resepObats.splice(index, 1);

          return deletedResepObat;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteResepObat({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalled();
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.resepObat.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
