import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Poliklinik } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { PoliklinikService } from './poliklinik.service';

describe('PoliklinikService', () => {
  let service: PoliklinikService;

  const mockPrismaService = {
    poliklinik: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const poliklinik: Poliklinik = {
    id: randomString(36),
    nama: 'anak',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const polikliniks: Poliklinik[] = [
    poliklinik,
    {
      id: randomString(36),
      nama: 'kebidanan',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [PoliklinikService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<PoliklinikService>(PoliklinikService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.poliklinik) {
      mockPrismaService.poliklinik[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPoliklinik', () => {
    it('should create and return created poliklinik', async () => {
      // arrange
      mockPrismaService.poliklinik.create.mockResolvedValueOnce(poliklinik);

      // act
      const testResult = await service.createPoliklinik({
        data: {
          nama: 'anak',
        },
      });

      // assert
      expect(testResult).toEqual(poliklinik);
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledWith({
        data: {
          nama: 'anak',
        },
      });
    });

    it('should not create poliklinik when poliklinik already exist', async () => {
      // arrange
      mockPrismaService.poliklinik.create.mockImplementationOnce((args) => {
        if (
          polikliniks.find((poliklinik) => poliklinik.nama === args.data.nama)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the poliklinik.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createPoliklinik({
        data: {
          nama: 'anak',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledWith({
        data: {
          nama: 'anak',
        },
      });
    });

    it('should not create poliklinik when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.poliklinik.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createPoliklinik({
        data: {
          nama: 'kebidanan',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.create).toHaveBeenCalledWith({
        data: {
          nama: 'kebidanan',
        },
      });
    });
  });

  describe('poliklinik', () => {
    it('should return poliklinik when poliklinik with given argument is found', async () => {
      // arrange
      mockPrismaService.poliklinik.findUnique.mockImplementationOnce((args) =>
        polikliniks.find((poliklinik) => poliklinik.id === args.where.id),
      );

      // act
      const testResult = await service.poliklinik({
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(poliklinik);
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalledWith({
        where: {
          id: poliklinik.id,
        },
      });
    });

    it('should return undefined when poliklinik with given argument is not found', async () => {
      // arrange
      mockPrismaService.poliklinik.findUnique.mockImplementationOnce((args) =>
        polikliniks.find((poliklinik) => poliklinik.id === args.where.id),
      );

      const id = randomString(36);

      // act
      const testResult = await service.poliklinik({
        where: {
          id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.findUnique).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('polikliniks', () => {
    it('should return list of specialist', async () => {
      // arrange
      mockPrismaService.poliklinik.findMany.mockResolvedValueOnce(polikliniks);

      // act
      const testResult = await service.polikliniks({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult).toEqual(polikliniks);
      expect(testResult).not.toHaveLength(0);
      expect(testResult).toHaveLength(polikliniks.length);
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no poliklinik found in database', async () => {
      // arrange
      mockPrismaService.poliklinik.findMany.mockResolvedValueOnce([]);

      // act
      const testResult = await service.polikliniks({
        skip: 0,
      });

      // assert
      expect(testResult).toEqual([]);
      expect(testResult).toHaveLength(0);
      expect(testResult).not.toHaveLength(polikliniks.length);
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });
  });

  describe('updatePoliklinik', () => {
    it('should update and return updated poliklinik', async () => {
      // arrange
      const updateData = {
        nama: 'bedah umum',
      };

      const updatedPoliklinik = poliklinik;

      updatedPoliklinik.nama = updateData.nama;

      mockPrismaService.poliklinik.update.mockResolvedValueOnce(
        updatedPoliklinik,
      );

      // act
      const testResult = await service.updatePoliklinik({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedPoliklinik);
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledWith({
        data: {
          nama: updateData.nama,
        },
        where: {
          id: poliklinik.id,
        },
      });
    });

    it('should not update poliklinik when poliklinik code to be updated already exist', async () => {
      // arrange
      mockPrismaService.poliklinik.update.mockImplementationOnce((args) => {
        if (
          polikliniks.find((poliklinik) => poliklinik.nama === args.data.nama)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the poliklinik.nama',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updatePoliklinik({
        data: {
          nama: 'kebidanan',
        },
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledWith({
        data: {
          nama: 'kebidanan',
        },
        where: {
          id: poliklinik.id,
        },
      });
    });

    it('should not update poliklinik when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.poliklinik.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updatePoliklinik({
        data: {
          nama: 'kebidanan',
        },
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.update).toHaveBeenCalledWith({
        data: {
          nama: 'kebidanan',
        },
        where: {
          id: poliklinik.id,
        },
      });
    });
  });

  describe('deletePoliklinik', () => {
    it('should delete and return deleted poliklinik', async () => {
      // arrange
      mockPrismaService.poliklinik.delete.mockImplementationOnce((args) => {
        const index = polikliniks.findIndex(
          (poliklinik) => poliklinik.id === args.where.id,
        );

        if (index > -1) {
          const deletedPoliklinik = polikliniks[index];

          polikliniks.splice(index, 1);

          return deletedPoliklinik;
        }
      });

      // act
      const testResult = await service.deletePoliklinik({
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(poliklinik);
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalledWith({
        where: {
          id: poliklinik.id,
        },
      });
    });

    it('should not delete and return undefined when poliklinik is not found', async () => {
      // arrange
      mockPrismaService.poliklinik.delete.mockImplementationOnce((args) => {
        const index = polikliniks.findIndex(
          (poliklinik) => poliklinik.id === args.where.id,
        );

        if (index > -1) {
          const deletedPoliklinik = polikliniks[index];

          polikliniks.splice(index, 1);

          return deletedPoliklinik;
        }
      });

      // act
      const testResult = await service.deletePoliklinik({
        where: {
          id: poliklinik.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined;
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalled();
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.poliklinik.delete).toHaveBeenCalledWith({
        where: {
          id: poliklinik.id,
        },
      });
    });
  });
});
