import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Spesialis } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { SpesialisService } from './spesialis.service';

describe('SpesialisService', () => {
  let service: SpesialisService;

  const specialist: Spesialis = {
    id: randomString(36),
    kode: '001',
    nama: 'penyakit dalam',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const specialists: Spesialis[] = [
    specialist,
    {
      id: randomString(36),
      kode: '002',
      nama: 'anak',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockPrismaService = {
    spesialis: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [SpesialisService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<SpesialisService>(SpesialisService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.spesialis) {
      mockPrismaService.spesialis[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createSpecialist', () => {
    it('should create and return created specialist', async () => {
      // arrange
      mockPrismaService.spesialis.create.mockResolvedValueOnce(specialist);

      // act
      const testResult = await service.createSpecialist({
        data: {
          kode: '001',
          nama: 'penyakit dalam',
        },
      });

      // assert
      expect(testResult).toEqual(specialist);
      expect(mockPrismaService.spesialis.create).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledWith({
        data: {
          kode: '001',
          nama: 'penyakit dalam',
        },
      });
    });

    it('should not create specialist when specialist already exist', async () => {
      // arrange
      mockPrismaService.spesialis.create.mockImplementationOnce((args) => {
        if (
          specialists.find((specialist) => specialist.kode === args.data.kode)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the spesialis.kode',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createSpecialist({
        data: {
          kode: '001',
          nama: 'penyakit dalam',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.spesialis.create).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledWith({
        data: {
          kode: '001',
          nama: 'penyakit dalam',
        },
      });
    });

    it('should not create specialist when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.spesialis.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createSpecialist({
        data: {
          kode: '002',
          nama: 'anak',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.spesialis.create).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.create).toHaveBeenCalledWith({
        data: {
          kode: '002',
          nama: 'anak',
        },
      });
    });
  });

  describe('specialist', () => {
    it('should return specialist when specialist with given argument is found', async () => {
      // arrange
      mockPrismaService.spesialis.findUnique.mockImplementationOnce((args) =>
        specialists.find((specialist) => specialist.id === args.where.id),
      );

      // act
      const testResult = await service.specialist({
        where: {
          id: specialist.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(specialist);
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalledWith({
        where: {
          id: specialist.id,
        },
      });
    });

    it('should return undefined when specialist with given argument is not found', async () => {
      // arrange
      mockPrismaService.spesialis.findUnique.mockImplementationOnce((args) =>
        specialists.find((specialist) => specialist.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.specialist({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('specialists', () => {
    it('should return list of specialist', async () => {
      // arrange
      mockPrismaService.spesialis.findMany.mockResolvedValueOnce(specialists);

      // act
      const testResult = await service.specialists({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(specialists);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(specialists.length);
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no specialist found in database', async () => {
      // arrange
      mockPrismaService.spesialis.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.specialists({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(specialists.length);
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateSpecialist', () => {
    it('should update and return updated specialist', async () => {
      // arrange
      const updateData = {
        nama: 'mata',
      };

      const updatedSpecialist = specialist;

      updatedSpecialist.nama = updateData.nama;

      mockPrismaService.spesialis.update.mockResolvedValueOnce(
        updatedSpecialist,
      );

      // act
      const testResult = await service.updateSpecialist({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedSpecialist.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedSpecialist);
      expect(mockPrismaService.spesialis.update).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledWith({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedSpecialist.id,
        },
      });
    });

    it('should not update specialist when specialist code to be updated already exist', async () => {
      // arrange
      mockPrismaService.spesialis.update.mockImplementationOnce((args) => {
        if (
          specialists.find((specialist) => specialist.kode === args.data.kode)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the spesialis.kode',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateSpecialist({
        data: {
          kode: '002',
        },
        where: {
          id: specialist.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.spesialis.update).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledWith({
        data: {
          kode: '002',
        },
        where: {
          id: specialist.id,
        },
      });
    });

    it('should not update specialist when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.spesialis.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateSpecialist({
        data: {
          nama: 'mata',
        },
        where: {
          id: specialist.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.spesialis.update).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.update).toHaveBeenCalledWith({
        data: {
          nama: 'mata',
        },
        where: {
          id: specialist.id,
        },
      });
    });
  });

  describe('deleteSpecialist', () => {
    it('should delete and return deleted specialist', async () => {
      // arrange
      mockPrismaService.spesialis.delete.mockImplementationOnce((args) => {
        const index = specialists.findIndex(
          (specialist) => specialist.id === args.where.id,
        );

        if (index > -1) {
          const deletedSpecialist = specialists[index];

          specialists.splice(index, 1);

          return deletedSpecialist;
        }
      });

      // act
      const testResult = await service.deleteSpecialist({
        where: {
          id: specialist.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(specialist);
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalledWith({
        where: {
          id: specialist.id,
        },
      });
    });

    it('should not delete and return undefined when specialist is not found', async () => {
      // arrange
      mockPrismaService.spesialis.delete.mockImplementationOnce((args) => {
        const index = specialists.findIndex(
          (specialist) => specialist.id === args.where.id,
        );

        if (index > -1) {
          const deletedSpecialist = specialists[index];

          specialists.splice(index, 1);

          return deletedSpecialist;
        }
      });

      // act
      const testResult = await service.deleteSpecialist({
        where: {
          id: specialist.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalled();
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.spesialis.delete).toHaveBeenCalledWith({
        where: {
          id: specialist.id,
        },
      });
    });
  });
});
