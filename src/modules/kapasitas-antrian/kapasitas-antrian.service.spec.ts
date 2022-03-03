import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { KapasitasAntrian } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { KapasitasAntrianService } from './kapasitas-antrian.service';

describe('KapasitasAntrianService', () => {
  let service: KapasitasAntrianService;

  const mockPrismaService = {
    kapasitasAntrian: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const jadwalPraktekId = randomString(36);

  const randomId = randomString(36);

  const kapasitasAntrian: KapasitasAntrian = {
    id: randomString(36),
    kuota: 40,
    jadwalPraktekId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const kapasitasAntrians: KapasitasAntrian[] = [
    kapasitasAntrian,
    {
      id: randomString(36),
      kuota: 40,
      jadwalPraktekId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [KapasitasAntrianService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<KapasitasAntrianService>(KapasitasAntrianService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.kapasitasAntrian) {
      mockPrismaService.kapasitasAntrian[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createKapasitasAntrian', () => {
    it('should create and return created kapasitas antrian', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.create.mockResolvedValueOnce(
        kapasitasAntrian,
      );

      // act
      const testResult = await service.createKapasitasAntrian({
        data: {
          kuota: 40,
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });

      // assert
      expect(testResult).toMatchObject(kapasitasAntrian);
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalledWith({
        data: {
          kuota: 40,
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });
    });

    it('should not create when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createKapasitasAntrian({
        data: {
          kuota: 40,
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.create).toHaveBeenCalledWith({
        data: {
          kuota: 40,
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });
    });
  });

  describe('kapasitasAntrian', () => {
    it('should return one kapasitas antrian based on the given arguments', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.findUnique.mockResolvedValueOnce(
        kapasitasAntrian,
      );

      // act
      const testResult = await service.kapasitasAntrian({
        where: {
          id: kapasitasAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(kapasitasAntrian);
      expect(mockPrismaService.kapasitasAntrian.findUnique).toHaveBeenCalled();
      expect(
        mockPrismaService.kapasitasAntrian.findUnique,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockPrismaService.kapasitasAntrian.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: kapasitasAntrian.id,
        },
      });
    });

    it('should return null or undefined when no kapasitas antrian found based on the given arguments', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.findUnique.mockImplementationOnce(
        (args) => {
          if (args.where.id) {
            return kapasitasAntrians.find(
              (kapasitasAntrian) => kapasitasAntrian.id === args.where.id,
            );
          }
        },
      );

      // act
      const testResult = await service.kapasitasAntrian({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.kapasitasAntrian.findUnique).toHaveBeenCalled();
      expect(
        mockPrismaService.kapasitasAntrian.findUnique,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockPrismaService.kapasitasAntrian.findUnique,
      ).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('kapasitasAntrians', () => {
    it('should return list of kapasitas antrian', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.findMany.mockResolvedValueOnce(
        kapasitasAntrians,
      );

      // act
      const testResult = await service.kapasitasAntrians({
        skip: 0,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(kapasitasAntrians.length);
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
      });
    });

    it('should return empty array when no kapasitas antrian found in database', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.findMany.mockImplementationOnce(
        (args) => {
          if (args.skip >= 100) {
            return [];
          }
        },
      );

      // act
      const testResult = await service.kapasitasAntrians({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updateKapasitasAntrian', () => {
    it('should update and return updated kapasitas antrian', async () => {
      // arrange
      const updateData = {
        kuota: 45,
      };

      const updatedKapasitasAntrian = kapasitasAntrian;

      kapasitasAntrian.kuota = updateData.kuota;

      mockPrismaService.kapasitasAntrian.update.mockResolvedValueOnce(
        updatedKapasitasAntrian,
      );

      // act
      const testResult = await service.updateKapasitasAntrian({
        data: {
          ...updateData,
        },
        where: {
          id: updatedKapasitasAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedKapasitasAntrian);
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedKapasitasAntrian.id,
        },
      });
    });

    it('should not update when encounter unexpected error', async () => {
      // arrange
      const updateData = {
        kuota: 45,
      };

      mockPrismaService.kapasitasAntrian.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateKapasitasAntrian({
        data: {
          ...updateData,
        },
        where: {
          id: kapasitasAntrian.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: kapasitasAntrian.id,
        },
      });
    });
  });

  describe('deleteKapasitasAntrian', () => {
    it('should delete and return deleted kapasitas antrian', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.delete.mockImplementationOnce(
        (args) => {
          const index = kapasitasAntrians.findIndex(
            (kapasitasAntrian) => kapasitasAntrian.id === args.where.id,
          );

          if (index > -1) {
            const deletedKapasitasAntrian = kapasitasAntrians[index];

            kapasitasAntrians.splice(index, 1);

            return deletedKapasitasAntrian;
          }
        },
      );

      // act
      const testResult = await service.deleteKapasitasAntrian({
        where: {
          id: kapasitasAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(kapasitasAntrian);
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalledWith({
        where: {
          id: kapasitasAntrian.id,
        },
      });
    });

    it('should return null or undefined when no kapasitas antrian found based on the given id', async () => {
      // arrange
      mockPrismaService.kapasitasAntrian.delete.mockImplementationOnce(
        (args) => {
          const index = kapasitasAntrians.findIndex(
            (kapasitasAntrian) => kapasitasAntrian.id === args.where.id,
          );

          if (index > -1) {
            const deletedKapasitasAntrian = kapasitasAntrians[index];

            kapasitasAntrians.splice(index, 1);

            return deletedKapasitasAntrian;
          }
        },
      );

      // act
      const testResult = await service.deleteKapasitasAntrian({
        where: {
          id: kapasitasAntrian.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalled();
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.kapasitasAntrian.delete).toHaveBeenCalledWith({
        where: {
          id: kapasitasAntrian.id,
        },
      });
    });
  });
});
