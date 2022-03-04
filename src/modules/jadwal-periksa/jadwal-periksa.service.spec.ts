import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JadwalPeriksa } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { JadwalPeriksaService } from './jadwal-periksa.service';

describe('JadwalPeriksaService', () => {
  let service: JadwalPeriksaService;

  const mockPrismaService = {
    jadwalPeriksa: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const fakeDate = new Date();

  const fakeId = randomString(36);

  const fakeTgl = new Date(Date.now());

  const jadwalPeriksa: JadwalPeriksa = {
    id: randomString(36),
    hari: 'senin',
    tgl: fakeTgl,
    createdAt: fakeDate,
    updatedAt: fakeDate,
  };

  const jadwalPeriksas: JadwalPeriksa[] = [
    jadwalPeriksa,
    {
      id: randomString(36),
      hari: 'senin',
      tgl: fakeTgl,
      createdAt: fakeDate,
      updatedAt: fakeDate,
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [JadwalPeriksaService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<JadwalPeriksaService>(JadwalPeriksaService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.jadwalPeriksa) {
      mockPrismaService.jadwalPeriksa[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createJadwalPeriksa', () => {
    it('should create and return created jadwal periksa', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.create.mockResolvedValueOnce(
        jadwalPeriksa,
      );

      // act
      const testResult = await service.createJadwalPeriksa({
        data: {
          hari: 'senin',
          tgl: fakeTgl,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPeriksa);
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalledWith({
        data: {
          hari: 'senin',
          tgl: fakeTgl,
        },
      });
    });

    it('should not create jadwal periksa when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createJadwalPeriksa({
        data: {
          hari: 'senin',
          tgl: fakeTgl,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.create).toHaveBeenCalledWith({
        data: {
          hari: 'senin',
          tgl: fakeTgl,
        },
      });
    });
  });

  describe('jadwalPeriksa', () => {
    it('should return one jadwal periksa based on the given arguments', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.findUnique.mockResolvedValueOnce(
        jadwalPeriksa,
      );

      // act
      const testResult = await service.jadwalPeriksa({
        where: {
          id: jadwalPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPeriksa);
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalledWith({
        where: {
          id: jadwalPeriksa.id,
        },
      });
    });

    it('should return null or undefined when no jadwal periksa found based on the given arguments', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.findUnique.mockImplementationOnce(
        (args) => {
          if (args.where.id) {
            return jadwalPeriksas.find(
              (jadwalPeriksa) => jadwalPeriksa.id === args.where.id,
            );
          }
        },
      );

      // act
      const testResult = await service.jadwalPeriksa({
        where: {
          id: fakeId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.jadwalPeriksa.findUnique).toHaveBeenCalledWith({
        where: {
          id: fakeId,
        },
      });
    });
  });

  describe('jadwalPeriksas', () => {
    it('should return list of jadwal periksa', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.findMany.mockResolvedValueOnce(
        jadwalPeriksas,
      );

      // act
      const testResult = await service.jadwalPeriksas({
        skip: 0,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(jadwalPeriksas.length);
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
      });
    });

    it('should return empty array when no jadwal periksa found in database', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.findMany.mockImplementationOnce(
        (args) => {
          if (args.skip >= 100) {
            return [];
          }
        },
      );

      // act
      const testResult = await service.jadwalPeriksas({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updateJadwalPeriksa', () => {
    it('should update and return updated jadwal periksa', async () => {
      // arrange
      const updateData = {
        hari: "jum'at",
      };

      const updatedjadwalPeriksa = jadwalPeriksa;

      updatedjadwalPeriksa.hari = updateData.hari;

      mockPrismaService.jadwalPeriksa.update.mockResolvedValueOnce(
        updatedjadwalPeriksa,
      );

      // act
      const testResult = await service.updateJadwalPeriksa({
        data: {
          ...updateData,
        },
        where: {
          id: updatedjadwalPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedjadwalPeriksa);
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedjadwalPeriksa.id,
        },
      });
    });

    it('should not update when encounter unexpected error', async () => {
      // arrange
      const updateData = {
        hari: "jum'at",
      };

      mockPrismaService.jadwalPeriksa.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateJadwalPeriksa({
        data: {
          ...updateData,
        },
        where: {
          id: jadwalPeriksa.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: jadwalPeriksa.id,
        },
      });
    });
  });

  describe('deleteJadwalPeriksa', () => {
    it('should delete and return deleted jadwal periksa', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.delete.mockImplementationOnce((args) => {
        const index = jadwalPeriksas.findIndex(
          (jadwalPeriksa) => jadwalPeriksa.id === args.where.id,
        );

        if (index > -1) {
          const deletedjadwalPeriksa = jadwalPeriksas[index];

          jadwalPeriksas.splice(index, 1);

          return deletedjadwalPeriksa;
        }
      });

      // act
      const testResult = await service.deleteJadwalPeriksa({
        where: {
          id: jadwalPeriksa.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPeriksa);
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalledWith({
        where: {
          id: jadwalPeriksa.id,
        },
      });
    });

    it('should return null or undefined when no jadwal periksa found based on the given id', async () => {
      // arrange
      mockPrismaService.jadwalPeriksa.delete.mockImplementationOnce((args) => {
        const index = jadwalPeriksas.findIndex(
          (jadwalPeriksa) => jadwalPeriksa.id === args.where.id,
        );

        if (index > -1) {
          const deletedjadwalPeriksa = jadwalPeriksas[index];

          jadwalPeriksas.splice(index, 1);

          return deletedjadwalPeriksa;
        }
      });

      // act
      const testResult = await service.deleteJadwalPeriksa({
        where: {
          id: jadwalPeriksa.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPeriksa.delete).toHaveBeenCalledWith({
        where: {
          id: jadwalPeriksa.id,
        },
      });
    });
  });
});
