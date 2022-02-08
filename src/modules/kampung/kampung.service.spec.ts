import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Kampung } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { KampungService } from './kampung.service';

describe('KampungService', () => {
  let service: KampungService;

  const distrikId = randomString(36);

  const mockPrismaService = {
    kampung: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const kampung: Kampung = {
    id: randomString(36),
    nama: 'sereh',
    rt: '001',
    rw: '005',
    distrikId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const kampungs: Kampung[] = [
    kampung,
    {
      id: randomString(36),
      nama: 'yahim',
      rt: '003',
      rw: '002',
      distrikId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [KampungService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<KampungService>(KampungService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.kampung) {
      mockPrismaService.kampung[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createKampung', () => {
    it('should create and return created kampung', async () => {
      // arrange
      mockPrismaService.kampung.create.mockResolvedValueOnce(kampung);

      // act
      const testResult = await service.createKampung({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });

      // assert
      expect(testResult).toMatchObject(kampung);
      expect(mockPrismaService.kampung.create).toHaveBeenCalled();
      expect(mockPrismaService.kampung.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.create).toHaveBeenCalledWith({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });
    });

    it('should not create kampung when kampung already exist', async () => {
      // arrange
      mockPrismaService.kampung.create.mockImplementationOnce((args) => {
        if (kampungs.find((kampung) => kampung.nama === args.data.nama)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the kampung.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createKampung({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.kampung.create).toHaveBeenCalled();
      expect(mockPrismaService.kampung.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.create).toHaveBeenCalledWith({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });
    });

    it('should not create kampung when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.kampung.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot react database or something like that
      );

      // act
      const testResult = service.createKampung({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.kampung.create).toHaveBeenCalled();
      expect(mockPrismaService.kampung.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.create).toHaveBeenCalledWith({
        data: {
          nama: 'sereh',
          rt: '001',
          rw: '005',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });
    });
  });

  describe('kampung', () => {
    it('should return kampung when kampung with given argument is found', async () => {
      // arrange
      mockPrismaService.kampung.findUnique.mockImplementationOnce((args) =>
        kampungs.find((kampung) => kampung.id === args.where.id),
      );

      // act
      const testResult = await service.kampung({
        where: {
          id: kampung.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(kampung);
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalledWith({
        where: {
          id: kampung.id,
        },
      });
    });

    it('should return undefined when kampung with given argument is not found', async () => {
      // arrange
      mockPrismaService.kampung.findUnique.mockImplementationOnce((args) =>
        kampungs.find((kampung) => kampung.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.kampung({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('kampungs', () => {
    it('should return list of kampung', async () => {
      // arrange
      mockPrismaService.kampung.findMany.mockResolvedValueOnce(kampungs);

      // act
      const testResult = await service.kampungs({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(kampungs);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(kampungs.length);
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalled();
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no kampung found in database', async () => {
      // arrange
      mockPrismaService.kampung.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.kampungs({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(kampungs.length);
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalled();
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updateKampung', () => {
    it('should update and return updated kampung', async () => {
      // arrange
      const updateData = {
        nama: 'ifar besar',
      };

      const updatedKampung = kampung;

      updatedKampung.nama = updateData.nama;

      mockPrismaService.kampung.update.mockResolvedValueOnce(updatedKampung);

      // act
      const testResult = await service.updateKampung({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedKampung.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedKampung);
      expect(mockPrismaService.kampung.update).toHaveBeenCalled();
      expect(mockPrismaService.kampung.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.update).toHaveBeenCalledWith({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: updatedKampung.id,
        },
      });
    });

    it('should not update kampung when kampung name to be updated already exist', async () => {
      // arrange
      mockPrismaService.kampung.update.mockImplementationOnce((args) => {
        if (kampungs.find((distrik) => distrik.nama === args.data.nama)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the kampung.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateKampung({
        data: {
          nama: 'yahim',
        },
        where: {
          id: kampung.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.kampung.update).toHaveBeenCalled();
      expect(mockPrismaService.kampung.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.update).toHaveBeenCalledWith({
        data: {
          nama: 'yahim',
        },
        where: {
          id: kampung.id,
        },
      });
    });

    it('should not update kampung when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.kampung.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateKampung({
        data: {
          nama: 'ifar besar',
        },
        where: {
          id: kampung.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.kampung.update).toHaveBeenCalled();
      expect(mockPrismaService.kampung.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.update).toHaveBeenCalledWith({
        data: {
          nama: 'ifar besar',
        },
        where: {
          id: kampung.id,
        },
      });
    });
  });

  describe('deleteKampung', () => {
    it('should delete and return deleted kampung', async () => {
      // arrange
      mockPrismaService.kampung.delete.mockImplementationOnce((args) => {
        const index = kampungs.findIndex(
          (kampung) => kampung.id === args.where.id,
        );

        if (index > -1) {
          const deletedKampungs = kampungs[index];

          kampungs.splice(index, 1);

          return deletedKampungs;
        }
      });

      // act
      const testResult = await service.deleteKampung({
        where: {
          id: kampung.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(kampung);
      expect(mockPrismaService.kampung.delete).toHaveBeenCalled();
      expect(mockPrismaService.kampung.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.delete).toHaveBeenCalledWith({
        where: {
          id: kampung.id,
        },
      });
    });

    it('should not delete and return undefined when kampung is not found', async () => {
      // arrange
      mockPrismaService.kampung.delete.mockImplementationOnce((args) => {
        const index = kampungs.findIndex(
          (kampung) => kampung.id === args.where.id,
        );

        if (index > -1) {
          const deletedKampung = kampungs[index];

          kampungs.splice(index, 1);

          return deletedKampung;
        }
      });

      const id = randomString(36);

      // act
      const testResult = await service.deleteKampung({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.kampung.delete).toHaveBeenCalled();
      expect(mockPrismaService.kampung.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.kampung.delete).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
