import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PasienAntrian } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { PasienAntrianService } from './pasien-antrian.service';

describe('PasienAntrianService', () => {
  let service: PasienAntrianService;

  const mockPrismaService = {
    pasienAntrian: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const pasienId = randomString(36);

  const pasienAnakId = randomString(36);

  const jadwalPraktekId = randomString(36);

  const randomId = randomString(36);

  const tgl = new Date(2022, 3, 7);

  const pasienAntrian: PasienAntrian = {
    id: randomString(36),
    status: 'BP',
    nomorUrut: 1,
    pasienId,
    pasienAnakId: null,
    jadwalPraktekId,
    hari: 'senin',
    tgl,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const pasienAntrians: PasienAntrian[] = [
    pasienAntrian,
    {
      id: randomString(36),
      status: 'BP',
      nomorUrut: 2,
      pasienId: null,
      pasienAnakId,
      jadwalPraktekId,
      hari: 'senin',
      tgl,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [PasienAntrianService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<PasienAntrianService>(PasienAntrianService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.pasienAntrian)
      mockPrismaService.pasienAntrian[key].mockClear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPasienAntrian', () => {
    it('should create and return created pasien antrian', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.pasienAntrian.create.mockResolvedValueOnce(
        pasienAntrian,
      );

      // act
      const testResult = await service.createPasienAntrian({
        data: {
          status: 'BP',
          nomorUrut: 1,
          pasienId,
          jadwalPraktekId,
          hari: 'senin',
          tgl,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAntrian);
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledWith({
        where: {
          hari: 'senin',
          AND: [
            {
              tgl,
              nomorUrut: 1,
            },
          ],
        },
      });
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalledWith({
        data: {
          status: 'BP',
          nomorUrut: 1,
          pasienId,
          jadwalPraktekId,
          hari: 'senin',
          tgl,
        },
      });
    });

    it('should not create pasien antrian when nomor urut already taken', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findFirst.mockResolvedValueOnce(
        pasienAntrian,
      );

      // act
      const testResult = service.createPasienAntrian({
        data: {
          status: 'BP',
          nomorUrut: 1,
          pasienId,
          jadwalPraktekId,
          hari: 'senin',
          tgl,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledWith({
        where: {
          hari: 'senin',
          AND: [
            {
              tgl,
              nomorUrut: 1,
            },
          ],
        },
      });
      expect(mockPrismaService.pasienAntrian.create).not.toHaveBeenCalled();
    });

    it('should not cretae pasien antrian when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.pasienAntrian.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createPasienAntrian({
        data: {
          status: 'BP',
          nomorUrut: 1,
          pasienId,
          jadwalPraktekId,
          hari: 'senin',
          tgl,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledWith({
        where: {
          hari: 'senin',
          AND: [
            {
              tgl,
              nomorUrut: 1,
            },
          ],
        },
      });
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.create).toHaveBeenCalledWith({
        data: {
          status: 'BP',
          nomorUrut: 1,
          pasienId,
          jadwalPraktekId,
          hari: 'senin',
          tgl,
        },
      });
    });
  });

  describe('pasienAntrian', () => {
    it('should return one pasien antrian based on the given arguments', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findUnique.mockResolvedValueOnce(
        pasienAntrian,
      );

      // act
      const testResult = await service.pasienAntrian({
        where: {
          id: pasienAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAntrian);
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
    });

    it('should return null or undefined when no pasien antrian found based on the given arguments', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findUnique.mockImplementationOnce(
        (args) =>
          pasienAntrians.find(
            (pasienAntrian) => pasienAntrian.id === args.where.id,
          ),
      );

      // act
      const testResult = await service.pasienAntrian({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('pasienAntrians', () => {
    it('should return list of pasien antrian', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findMany.mockResolvedValueOnce(
        pasienAntrians,
      );

      // act
      const testResult = await service.pasienAntrians({
        skip: 0,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(pasienAntrians.length);
      expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
      });
    });
  });

  it('should return empty array when no pasien antrian found in database', async () => {
    // arrange
    mockPrismaService.pasienAntrian.findMany.mockImplementationOnce((args) => {
      if (args.skip >= 100) {
        return [];
      }
    });

    // act
    const testResult = await service.pasienAntrians({
      skip: 100,
      take: 100,
    });

    // assert
    expect(testResult).toBeInstanceOf(Array);
    expect(testResult.length).toEqual(0);
    expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalled();
    expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalledTimes(1);
    expect(mockPrismaService.pasienAntrian.findMany).toHaveBeenCalledWith({
      skip: 100,
      take: 100,
    });
  });

  describe('updatePasienAntrian', () => {
    it('should update and return updated pasien antrian', async () => {
      // arrange
      const updateData = {
        nomorUrut: 4,
      };

      const updatedPasienAntrian = pasienAntrian;

      updatedPasienAntrian.nomorUrut = updateData.nomorUrut;

      mockPrismaService.pasienAntrian.findUnique.mockResolvedValueOnce(
        pasienAntrian,
      );

      mockPrismaService.pasienAntrian.findFirst.mockResolvedValueOnce(null);

      mockPrismaService.pasienAntrian.update.mockResolvedValueOnce(
        updatedPasienAntrian,
      );

      // act
      const testResult = await service.updatePasienAntrian({
        data: {
          ...updateData,
        },
        where: {
          id: updatedPasienAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedPasienAntrian);
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledWith({
        where: {
          NOT: {
            id: pasienAntrian.id,
          },
          AND: [
            {
              hari: pasienAntrian.hari,
              tgl: pasienAntrian.tgl,
              nomorUrut: updateData.nomorUrut,
            },
          ],
        },
      });
      expect(mockPrismaService.pasienAntrian.update).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
          hari: pasienAntrian.hari,
          tgl: pasienAntrian.tgl,
        },
        where: {
          id: updatedPasienAntrian.id,
        },
      });
    });

    it('should not update pasien antrian when nomor urut already taken', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findUnique.mockResolvedValueOnce(
        pasienAntrian,
      );

      mockPrismaService.pasienAntrian.findFirst.mockResolvedValueOnce(
        pasienAntrians.find((pasienAntrian) => pasienAntrian.nomorUrut === 2),
      );

      // act
      const testResult = service.updatePasienAntrian({
        data: {
          nomorUrut: 2,
        },
        where: {
          id: pasienAntrian.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findFirst).toHaveBeenCalledWith({
        where: {
          NOT: {
            id: pasienAntrian.id,
          },
          AND: [
            {
              hari: pasienAntrian.hari,
              tgl: pasienAntrian.tgl,
              nomorUrut: 2,
            },
          ],
        },
      });
      expect(mockPrismaService.pasienAntrian.update).not.toHaveBeenCalled();
    });

    it('should not update pasien antrian when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasienAntrian.findUnique.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updatePasienAntrian({
        data: {
          nomorUrut: 2,
        },
        where: {
          id: pasienAntrian.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.pasienAntrian.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
      expect(mockPrismaService.pasienAntrian.findFirst).not.toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.update).not.toHaveBeenCalled();
    });
  });

  describe('deletePasienAntrian', () => {
    it('should delete and return deleted pasien antrian', async () => {
      // arrange
      mockPrismaService.pasienAntrian.delete.mockImplementationOnce((args) => {
        const index = pasienAntrians.findIndex(
          (pasienAntrian) => pasienAntrian.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasienAntrian = pasienAntrians[index];

          pasienAntrians.splice(index, 1);

          return deletedPasienAntrian;
        }
      });

      // act
      const testResult = await service.deletePasienAntrian({
        where: {
          id: pasienAntrian.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAntrian);
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
    });

    it('should return null or undefined when no pasien antrian found based on the given id', async () => {
      // arrange
      mockPrismaService.pasienAntrian.delete.mockImplementationOnce((args) => {
        const index = pasienAntrians.findIndex(
          (pasienAntrian) => pasienAntrian.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasienAntrian = pasienAntrians[index];

          pasienAntrians.splice(index, 1);

          return deletedPasienAntrian;
        }
      });

      // act
      const testResult = await service.deletePasienAntrian({
        where: {
          id: pasienAntrian.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAntrian.delete).toHaveBeenCalledWith({
        where: {
          id: pasienAntrian.id,
        },
      });
    });
  });
});
