import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Diagnosa } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { DiagnosaService } from './diagnosa.service';

describe('DiagnosaService', () => {
  let service: DiagnosaService;

  const mockPrismaService = {
      diagnosa: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    },
    hasilPeriksaId = randomString(36),
    diagnosa: Diagnosa = {
      id: randomString(36),
      nama: 'malaria',
      hasilPeriksaId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    diagnosas: Diagnosa[] = [
      diagnosa,
      {
        id: randomString(36),
        nama: 'flu',
        hasilPeriksaId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [DiagnosaService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<DiagnosaService>(DiagnosaService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.diagnosa) {
      mockPrismaService.diagnosa[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createDiagnosa', () => {
    it('should create and return created diagnosa', async () => {
      // arrange
      mockPrismaService.diagnosa.create.mockResolvedValueOnce(diagnosa);

      // act
      const testResult = await service.createDiagnosa({
        data: {
          nama: 'malaria',
          hasilPeriksaId,
        },
      });

      // assert
      expect(testResult).toMatchObject(diagnosa);
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalledWith({
        data: {
          nama: 'malaria',
          hasilPeriksaId,
        },
      });
    });

    it('should not create diagnosa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.diagnosa.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createDiagnosa({
        data: {
          nama: 'malaria',
          hasilPeriksaId,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.create).toHaveBeenCalledWith({
        data: {
          nama: 'malaria',
          hasilPeriksaId,
        },
      });
    });
  });

  describe('diagnosa', () => {
    it('should return diagnosa when diagnosa with given argument is found', async () => {
      // arrange
      mockPrismaService.diagnosa.findUnique.mockImplementationOnce((args) =>
        diagnosas.find((diagnosa) => diagnosa.id === args.where.id),
      );

      // act
      const testResult = await service.diagnosa({
        where: {
          id: diagnosa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(diagnosa);
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalledWith({
        where: {
          id: diagnosa.id,
        },
      });
    });

    it('should return undefined when diagnosa with given argument is not found', async () => {
      // arrange
      mockPrismaService.diagnosa.findUnique.mockImplementationOnce((args) =>
        diagnosas.find((diagnosa) => diagnosa.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.diagnosa({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('diagnosas', () => {
    it('should return list of diagnosa', async () => {
      // arrange
      mockPrismaService.diagnosa.findMany.mockResolvedValueOnce(diagnosas);

      // act
      const testResult = await service.diagnosas({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(diagnosas);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(diagnosas.length);
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no diagnosa found in database', async () => {
      // arrange
      mockPrismaService.diagnosa.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.diagnosas({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(diagnosas.length);
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateDiagnosa', () => {
    it('should update and return updated diagnosa', async () => {
      // arrange
      const updateData = {
        nama: 'Demam Berdarah',
      };

      const updatedDiagnosa = diagnosa;

      updatedDiagnosa.nama = updateData.nama;

      mockPrismaService.diagnosa.update.mockResolvedValueOnce(updatedDiagnosa);

      // act
      const testResult = await service.updateDiagnosa({
        data: {
          nama: updatedDiagnosa.nama,
        },
        where: {
          id: updatedDiagnosa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedDiagnosa);
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalledWith({
        data: {
          nama: updatedDiagnosa.nama,
        },
        where: {
          id: updatedDiagnosa.id,
        },
      });
    });
    it('should not update diagnosa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.diagnosa.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateDiagnosa({
        data: {
          nama: 'Demam Berdarah',
        },
        where: {
          id: diagnosa.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.update).toHaveBeenCalledWith({
        data: {
          nama: 'Demam Berdarah',
        },
        where: {
          id: diagnosa.id,
        },
      });
    });
  });

  describe('deleteDiagnosa', () => {
    it('should delete and return deleted hasil periksa', async () => {
      // arrange
      mockPrismaService.diagnosa.delete.mockImplementationOnce((args) => {
        const index = diagnosas.findIndex(
          (diagnosa) => diagnosa.id === args.where.id,
        );

        if (index > -1) {
          const deletedDiagnosa = diagnosas[index];

          diagnosas.splice(index, 1);

          return deletedDiagnosa;
        }
      });

      // act
      const testResult = await service.deleteDiagnosa({
        where: {
          id: diagnosa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(diagnosa);
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalledWith({
        where: {
          id: diagnosa.id,
        },
      });
    });

    it('should not delete and return undefined when hasil periksa is not found', async () => {
      // arrange
      mockPrismaService.diagnosa.delete.mockImplementationOnce((args) => {
        const index = diagnosas.findIndex(
          (diagnosa) => diagnosa.id === args.where.id,
        );

        if (index > -1) {
          const deletedDiagnosa = diagnosas[index];

          diagnosas.splice(index, 1);

          return deletedDiagnosa;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteDiagnosa({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalled();
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.diagnosa.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
