import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Distrik } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { DistrikService } from './distrik.service';

describe('DistrikService', () => {
  let service: DistrikService;

  const mockPrismaService = {
    distrik: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const distrik: Distrik = {
    id: randomString(36),
    nama: 'testdistrik',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const distriks: Distrik[] = [
    distrik,
    {
      id: randomString(36),
      nama: 'testdistrik2',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [DistrikService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<DistrikService>(DistrikService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.distrik) {
      mockPrismaService.distrik[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createDistrik', () => {
    it('should create and return created distrik', async () => {
      // arrange
      mockPrismaService.distrik.create.mockResolvedValueOnce(distrik);

      // act
      const testResult = await service.createDistrik({
        data: {
          nama: 'testdistrik',
        },
      });

      // assert
      expect(testResult).toMatchObject(distrik);
      expect(mockPrismaService.distrik.create).toHaveBeenCalled();
      expect(mockPrismaService.distrik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.create).toHaveBeenCalledWith({
        data: {
          nama: 'testdistrik',
        },
      });
    });

    it('should not create distrik when distrik already exist', async () => {
      // arrange
      mockPrismaService.distrik.create.mockImplementationOnce((args) => {
        if (distriks.find((distrik) => distrik.nama === args.data.nama)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the distrik.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createDistrik({
        data: {
          nama: 'testdistrik',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.distrik.create).toHaveBeenCalled();
      expect(mockPrismaService.distrik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.create).toHaveBeenCalledWith({
        data: {
          nama: 'testdistrik',
        },
      });
    });

    it('should not create distrik when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.distrik.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot react database or something like that
      );

      // act
      const testResult = service.createDistrik({
        data: {
          nama: 'testdistrik',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.distrik.create).toHaveBeenCalled();
      expect(mockPrismaService.distrik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.create).toHaveBeenCalledWith({
        data: {
          nama: 'testdistrik',
        },
      });
    });
  });

  describe('distrik', () => {
    it('should return distrik when distrik with given argument is found', async () => {
      // arrange
      mockPrismaService.distrik.findUnique.mockImplementationOnce((args) =>
        distriks.find((distrik) => distrik.id === args.where.id),
      );

      // act
      const testResult = await service.distrik({
        where: {
          id: distrik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(distrik);
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalledWith({
        where: {
          id: distrik.id,
        },
      });
    });

    it('should return undefined when distrik with given argument is not found', async () => {
      // arrange
      mockPrismaService.distrik.findUnique.mockImplementationOnce((args) =>
        distriks.find((distrik) => distrik.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.distrik({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('distriks', () => {
    it('should return list of distrik', async () => {
      // arrange
      mockPrismaService.distrik.findMany.mockResolvedValueOnce(distriks);

      // act
      const testResult = await service.distriks({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(distriks);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(distriks.length);
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalled();
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no distriks found in database', async () => {
      // arrange
      mockPrismaService.distrik.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.distriks({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(distriks.length);
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalled();
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateDistrik', () => {
    it('should update and return updated distrik', async () => {
      // arrange
      const updateData = {
        nama: randomString(25),
      };

      const updatedDistrik = distrik;

      updatedDistrik.nama = updateData.nama;

      mockPrismaService.distrik.update.mockResolvedValueOnce(updatedDistrik);

      // act
      const testResult = await service.updateDistrik({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedDistrik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedDistrik);
      expect(mockPrismaService.distrik.update).toHaveBeenCalled();
      expect(mockPrismaService.distrik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.update).toHaveBeenCalledWith({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedDistrik.id,
        },
      });
    });

    it('should not update distrik when distrik name to be updated already exist', async () => {
      // arrange
      mockPrismaService.distrik.update.mockImplementationOnce((args) => {
        if (distriks.find((distrik) => distrik.nama === args.data.nama)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the distrik.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateDistrik({
        data: {
          nama: 'testdistrik2',
        },
        where: {
          id: distrik.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.distrik.update).toHaveBeenCalled();
      expect(mockPrismaService.distrik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.update).toHaveBeenCalledWith({
        data: {
          nama: 'testdistrik2',
        },
        where: {
          id: distrik.id,
        },
      });
    });

    it('should not update distrik when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.distrik.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateDistrik({
        data: {
          nama: 'demta',
        },
        where: {
          id: distrik.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.distrik.update).toHaveBeenCalled();
      expect(mockPrismaService.distrik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.update).toHaveBeenCalledWith({
        data: {
          nama: 'demta',
        },
        where: {
          id: distrik.id,
        },
      });
    });
  });

  describe('deleteDistrik', () => {
    it('should delete and return deleted distrik', async () => {
      // arrange
      mockPrismaService.distrik.delete.mockImplementationOnce((args) => {
        const index = distriks.findIndex(
          (distrik) => distrik.id === args.where.id,
        );

        if (index > -1) {
          const deletedDistrik = distriks[index];

          distriks.splice(index, 1);

          return deletedDistrik;
        }
      });

      // act
      const testResult = await service.deleteDistrik({
        where: {
          id: distrik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(distrik);
      expect(mockPrismaService.distrik.delete).toHaveBeenCalled();
      expect(mockPrismaService.distrik.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.delete).toHaveBeenCalledWith({
        where: {
          id: distrik.id,
        },
      });
    });

    it('should not delete and return undefined when distrik is not found', async () => {
      // arrange
      mockPrismaService.distrik.delete.mockImplementationOnce((args) => {
        const index = distriks.findIndex(
          (distrik) => distrik.id === args.where.id,
        );

        if (index > -1) {
          const deletedDistrik = distriks[index];

          distriks.splice(index, 1);

          return deletedDistrik;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteDistrik({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.distrik.delete).toHaveBeenCalled();
      expect(mockPrismaService.distrik.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.distrik.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
