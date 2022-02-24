import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Dokter } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { DokterService } from './dokter.service';

describe('DokterService', () => {
  let service: DokterService;

  const spesialisId = randomString(36);

  const poliklinikId = randomString(36);

  const dokter: Dokter = {
    id: randomString(36),
    nip: '0123456789012345',
    spesialisId,
    poliklinikId,
    agama: 'ISLAM',
    asal: 'jayapura',
    email: 'example@mail.com',
    golDarah: 'A',
    jenisKelamin: 'L',
    namaLengkap: 'example',
    noTelp: '081392515999',
    pendidikan: undefined,
    photo: 'https://picsum.photos/200',
    suku: 'jawa',
    tempatLahir: 'jayapura',
    tglLahir: new Date(1980, 7, 3),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const dokters: Dokter[] = [
    dokter,
    {
      id: randomString(36),
      nip: '0987654321234567',
      spesialisId,
      poliklinikId,
      agama: 'ISLAM',
      asal: 'jayapura',
      email: 'test@mail.com',
      golDarah: 'A',
      jenisKelamin: 'L',
      namaLengkap: 'test',
      noTelp: '081392515999',
      pendidikan: undefined,
      photo: 'https://picsum.photos/200',
      suku: 'jawa',
      tempatLahir: 'jayapura',
      tglLahir: new Date(1980, 7, 3),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockPrismaService = {
    dokter: {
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
      providers: [DokterService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<DokterService>(DokterService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.dokter) {
      mockPrismaService.dokter[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createDokter', () => {
    it('should create and return created dokter', async () => {
      // arrange
      mockPrismaService.dokter.create.mockResolvedValueOnce(dokter);

      // act
      const testResult = await service.createDokter({
        data: {
          nip: '0123456789012345',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });

      // assert
      expect(testResult).toMatchObject(dokter);
      expect(mockPrismaService.dokter.create).toHaveBeenCalled();
      expect(mockPrismaService.dokter.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.create).toHaveBeenCalledWith({
        data: {
          nip: '0123456789012345',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });
    });

    it('should not create dokter when dokter nip already registered', async () => {
      // arrange
      mockPrismaService.dokter.create.mockImplementationOnce((args) => {
        if (dokters.find((dokter) => dokter.nip === args.data.nip)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the dokter.nip',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createDokter({
        data: {
          nip: '0123456789012345',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });

      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.dokter.create).toHaveBeenCalled();
      expect(mockPrismaService.dokter.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.create).toHaveBeenCalledWith({
        data: {
          nip: '0123456789012345',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'example@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'example',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });
    });

    it('should not create dokter when dokter email already registered', async () => {
      // arrange
      mockPrismaService.dokter.create.mockImplementationOnce((args) => {
        if (dokters.find((dokter) => dokter.email === args.data.email)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the dokter.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createDokter({
        data: {
          nip: '1122334455667788',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'test@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'test',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });

      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.dokter.create).toHaveBeenCalled();
      expect(mockPrismaService.dokter.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.create).toHaveBeenCalledWith({
        data: {
          nip: '1122334455667788',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'test@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'test',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });
    });

    it('should not create dokter when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.dokter.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createDokter({
        data: {
          nip: '1122334455667788',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'nnnn@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'test',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });

      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.dokter.create).toHaveBeenCalled();
      expect(mockPrismaService.dokter.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.create).toHaveBeenCalledWith({
        data: {
          nip: '1122334455667788',
          spesialisId,
          poliklinikId,
          agama: 'ISLAM',
          asal: 'jayapura',
          email: 'nnnn@mail.com',
          golDarah: 'A',
          jenisKelamin: 'L',
          namaLengkap: 'test',
          noTelp: '081392515999',
          pendidikan: undefined,
          photo: 'https://picsum.photos/200',
          suku: 'jawa',
          tempatLahir: 'jayapura',
          tglLahir: new Date(1980, 7, 3),
        },
      });
    });
  });

  describe('dokter', () => {
    it('should find one dokter based on the given argument', async () => {
      // arrange
      mockPrismaService.dokter.findUnique.mockResolvedValueOnce(dokter);

      // act
      const testResult = await service.dokter({
        where: {
          id: dokter.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(dokter);
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalledWith({
        where: {
          id: dokter.id,
        },
      });
    });

    it('should return null or undefined when dokter with given argument is not found', async () => {
      // arrange
      const randomId = randomString(36);

      mockPrismaService.dokter.findUnique.mockImplementationOnce((args) => {
        if (args.where.id) {
          return dokters.find((dokter) => dokter.id === args.where.id);
        }

        if (args.where.nip) {
          return dokters.find((dokter) => dokter.nip === args.where.nip);
        }

        if (args.where.email) {
          return dokters.find((dokter) => dokter.email === args.where.email);
        }
      });

      // act
      const testResult = await service.dokter({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.findUnique).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('dokters', () => {
    it('should return list of dokters', async () => {
      // arrange
      mockPrismaService.dokter.findMany.mockResolvedValueOnce(dokters);

      // act
      const testResult = await service.dokters({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(dokters.length);
      expect(testResult).toEqual(dokters);
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalled();
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no dokter found in database', async () => {
      // arrange
      mockPrismaService.dokter.findMany.mockImplementationOnce((args) => {
        if (args.skip >= 100) {
          return [];
        }
      });

      // act
      const testResult = await service.dokters({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalled();
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updateDokter', () => {
    it('should update and return updated dokter', async () => {
      // arrange
      const updateData = {
        namaLengkap: 'Triwibowo Ridho Permana',
      };

      const updatedDokter = dokter;

      updatedDokter.namaLengkap = updateData.namaLengkap;

      mockPrismaService.dokter.update.mockResolvedValueOnce(updatedDokter);

      // act
      const testResult = await service.updateDokter({
        data: {
          ...updateData,
        },
        where: {
          id: updatedDokter.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedDokter);
      expect(mockPrismaService.dokter.update).toHaveBeenCalled();
      expect(mockPrismaService.dokter.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedDokter.id,
        },
      });
    });

    it('should not update dokter when nip dokter to be updated already registered', async () => {
      // arrange
      mockPrismaService.dokter.update.mockImplementationOnce((args) => {
        if (
          dokters.find(
            (dokter) =>
              dokter.nip === args.data.nip && dokter.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the dokter.nip',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateDokter({
        data: {
          nip: '0987654321234567',
        },
        where: {
          id: dokter.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.dokter.update).toHaveBeenCalled();
      expect(mockPrismaService.dokter.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.update).toHaveBeenCalledWith({
        data: {
          nip: '0987654321234567',
        },
        where: {
          id: dokter.id,
        },
      });
    });

    it('should not update dokter when email dokter to be updated already registered', async () => {
      // arrange
      mockPrismaService.dokter.update.mockImplementationOnce((args) => {
        if (
          dokters.find(
            (dokter) =>
              dokter.email === args.data.email && dokter.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the dokter.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updateDokter({
        data: {
          email: 'test@mail.com',
        },
        where: {
          id: dokter.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.dokter.update).toHaveBeenCalled();
      expect(mockPrismaService.dokter.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.update).toHaveBeenCalledWith({
        data: {
          email: 'test@mail.com',
        },
        where: {
          id: dokter.id,
        },
      });
    });

    it('should not update dokter when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.dokter.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateDokter({
        data: {
          noTelp: '081392515993',
        },
        where: {
          id: dokter.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.dokter.update).toHaveBeenCalled();
      expect(mockPrismaService.dokter.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.update).toHaveBeenCalledWith({
        data: {
          noTelp: '081392515993',
        },
        where: {
          id: dokter.id,
        },
      });
    });
  });

  describe('deleteDokter', () => {
    it('should delete and return deleted dokter', async () => {
      // arrange
      mockPrismaService.dokter.delete.mockImplementationOnce((args) => {
        const index = dokters.findIndex(
          (dokter) => dokter.id === args.where.id,
        );

        if (index > -1) {
          const deletedDokter = dokters[index];

          dokters.splice(index, 1);

          return deletedDokter;
        }
      });

      // act
      const testResult = await service.deleteDokter({
        where: {
          id: dokter.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(dokter);
      expect(mockPrismaService.dokter.delete).toHaveBeenCalled();
      expect(mockPrismaService.dokter.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.delete).toHaveBeenCalledWith({
        where: {
          id: dokter.id,
        },
      });
    });

    it('should not delete and return undefined when dokter with the given arguments is not found', async () => {
      // arrange
      mockPrismaService.dokter.delete.mockImplementationOnce((args) => {
        const index = dokters.findIndex(
          (dokter) => dokter.id === args.where.id,
        );

        if (index > -1) {
          const deleteddokter = dokters[index];

          dokters.splice(index, 1);

          return deleteddokter;
        }
      });

      // act
      const testResult = await service.deleteDokter({
        where: {
          id: dokter.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.dokter.delete).toHaveBeenCalled();
      expect(mockPrismaService.dokter.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.dokter.delete).toHaveBeenCalledWith({
        where: {
          id: dokter.id,
        },
      });
    });
  });
});
