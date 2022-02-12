import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Pasien } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { prefixRandomString, randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { PasienService } from './pasien.service';

describe('PasienService', () => {
  let service: PasienService;

  const mockPrismaService = {
    pasien: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const pasien: Pasien = {
    id: randomString(36),
    noRegistrasi: prefixRandomString('YWR', 6),
    nik: '12345678909876543',
    namaLengkap: 'triwibowo ridho permana',
    tempatLahir: 'jayapura',
    tglLahir: new Date(1998, 9, 19),
    jenisKelamin: 'L',
    agama: 'ISLAM',
    golDarah: 'A',
    email: 'test@mail.com',
    asal: 'jayapura',
    suku: 'jawa',
    pendidikan: 'S1',
    noTelp: '081312345678',
    photo: 'https://picsum.photos/200',
    namaAyah: 'example',
    namaIbu: 'example',
    namaIstri: null,
    namaSuami: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const pasiens: Pasien[] = [
    pasien,
    {
      id: randomString(36),
      noRegistrasi: prefixRandomString('YWR', 6),
      nik: reverseString('12345678909876543'),
      namaLengkap: 'joko susilo',
      tempatLahir: 'jayapura',
      tglLahir: new Date(1998, 9, 19),
      jenisKelamin: 'L',
      agama: 'ISLAM',
      golDarah: 'A',
      email: 'example@mail.com',
      asal: 'jayapura',
      suku: 'jawa',
      pendidikan: 'S1',
      noTelp: '081312345678',
      photo: 'https://picsum.photos/200',
      namaAyah: 'example',
      namaIbu: 'example',
      namaIstri: null,
      namaSuami: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [PasienService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<PasienService>(PasienService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.pasien) {
      mockPrismaService.pasien[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPasien', () => {
    it('should create pasien and return created pasien', async () => {
      // arrange
      mockPrismaService.pasien.create.mockResolvedValueOnce(pasien);

      // act
      const testResult = await service.createPasien({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });

      // assert
      expect(testResult).toMatchObject(pasien);
      expect(mockPrismaService.pasien.create).toHaveBeenCalled();
      expect(mockPrismaService.pasien.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });
    });

    it('should not create pasien when pasien nik already registered', async () => {
      // arrange
      mockPrismaService.pasien.create.mockImplementationOnce((args) => {
        if (pasiens.find((pasien) => pasien.nik === args.data.nik)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasien.nik',
            'P2002',
            '3.8.1',
          );
        }
      });
      // act
      const testResult = service.createPasien({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasien.create).toHaveBeenCalled();
      expect(mockPrismaService.pasien.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });
    });

    it('should not create pasien when pasien email already registered', async () => {
      // arrange
      const registrationNumber = prefixRandomString('YWR', 6);

      mockPrismaService.pasien.create.mockImplementationOnce((args) => {
        if (pasiens.find((pasien) => pasien.email === args.data.email)) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasien.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createPasien({
        data: {
          noRegistrasi: registrationNumber,
          nik: reverseString('12345678909876543'),
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasien.create).toHaveBeenCalled();
      expect(mockPrismaService.pasien.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: registrationNumber,
          nik: reverseString('12345678909876543'),
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });
    });

    it('should not create pasien when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasien.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot reach database or something like that
      );

      const testResult = service.createPasien({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasien.create).toHaveBeenCalled();
      expect(mockPrismaService.pasien.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasien.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasien.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaAyah: 'example',
          namaIbu: 'example',
        },
      });
    });
  });

  describe('pasien', () => {
    it('should find one pasien based on the given argument', async () => {
      // arrange
      mockPrismaService.pasien.findUnique.mockResolvedValueOnce(pasien);

      // act
      const testResult = await service.pasien({
        where: {
          id: pasien.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasien);
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasien.id,
        },
      });
    });

    it('should return null or undefined when pasien with given argument is not found', async () => {
      // arrange
      const randomId = randomString(36);

      mockPrismaService.pasien.findUnique.mockImplementation((args) => {
        if (args.where.id) {
          return pasiens.find((pasien) => pasien.id === args.where.id);
        }

        if (args.where.noRegistrasi) {
          return pasiens.find(
            (pasien) => pasien.noRegistrasi === args.where.noRegistrasi,
          );
        }

        if (args.where.email) {
          return pasiens.find((pasien) => pasien.email === args.where.email);
        }
      });

      // act
      const testResult = await service.pasien({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('pasiens', () => {
    it('should return list of pasiens', async () => {
      // arrange
      mockPrismaService.pasien.findMany.mockResolvedValueOnce(pasiens);

      // act
      const testResult = await service.pasiens({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(pasiens.length);
      expect(testResult).toEqual(pasiens);
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no pasien found in database', async () => {
      // arrange
      mockPrismaService.pasien.findMany.mockImplementation((args) => {
        if (args.skip >= 100) {
          return [];
        }
      });

      // act
      const testResult = await service.pasiens({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updatePasien', () => {
    it('should update and return updated pasien', async () => {
      // arrange
      const updateData = {
        namaLengkap: 'updatednamalengkap',
      };

      const updatedPasien = pasien;

      updatedPasien.namaLengkap = updateData.namaLengkap;

      mockPrismaService.pasien.update.mockResolvedValueOnce(updatedPasien);

      // act
      const testResult = await service.updatePasien({
        data: {
          ...updateData,
        },
        where: {
          id: updatedPasien.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedPasien);
      expect(mockPrismaService.pasien.update).toHaveBeenCalled();
      expect(mockPrismaService.pasien.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedPasien.id,
        },
      });
    });

    it('should not update pasien when pasien nik already registered', async () => {
      // arrange
      mockPrismaService.pasien.update.mockImplementationOnce((args) => {
        if (
          pasiens.find(
            (pasien) =>
              pasien.nik === args.data.nik && pasien.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasien.nik',
            'P2002',
            '3.8.1',
          );
        }
      });
      // act
      const testResult = service.updatePasien({
        data: {
          nik: reverseString('12345678909876543'),
        },
        where: {
          id: pasien.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasien.update).toHaveBeenCalled();
      expect(mockPrismaService.pasien.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.update).toHaveBeenCalledWith({
        data: {
          nik: reverseString('12345678909876543'),
        },
        where: {
          id: pasien.id,
        },
      });
    });

    it('should not update pasien when pasien email to be updated already registered', async () => {
      // arrange
      mockPrismaService.pasien.update.mockImplementationOnce((args) => {
        if (
          pasiens.find(
            (pasien) =>
              pasien.email === args.data.email && pasien.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasien.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updatePasien({
        data: {
          email: 'example@mail.com',
        },
        where: {
          id: pasien.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasien.update).toHaveBeenCalled();
      expect(mockPrismaService.pasien.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.update).toHaveBeenCalledWith({
        data: {
          email: 'example@mail.com',
        },
        where: {
          id: pasien.id,
        },
      });
    });

    it('should not update pasien when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasien.update.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot reach database or something like that
      );

      const testResult = service.updatePasien({
        data: {
          tglLahir: new Date(1998, 9, 20),
        },
        where: {
          id: pasien.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasien.update).toHaveBeenCalled();
      expect(mockPrismaService.pasien.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.update).toHaveBeenCalledWith({
        data: {
          tglLahir: new Date(1998, 9, 20),
        },
        where: {
          id: pasien.id,
        },
      });
    });
  });

  describe('deletePasien', () => {
    it('should delete and return deleted pasien', async () => {
      // arrange
      mockPrismaService.pasien.delete.mockImplementationOnce((args) => {
        const index = pasiens.findIndex(
          (pasien) => pasien.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasien = pasiens[index];

          pasiens.splice(index, 1);

          return deletedPasien;
        }
      });

      // act
      const testResult = await service.deletePasien({
        where: {
          id: pasien.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasien);
      expect(mockPrismaService.pasien.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasien.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.delete).toHaveBeenCalledWith({
        where: {
          id: pasien.id,
        },
      });
    });

    it('should not delete and return undefined when pasien with the given arguments is not found', async () => {
      // arrange
      mockPrismaService.pasien.delete.mockImplementationOnce((args) => {
        const index = pasiens.findIndex(
          (pasien) => pasien.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasien = pasiens[index];

          pasiens.splice(index, 1);

          return deletedPasien;
        }
      });

      // act
      const testResult = await service.deletePasien({
        where: {
          id: pasien.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasien.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasien.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasien.delete).toHaveBeenCalledWith({
        where: {
          id: pasien.id,
        },
      });
    });
  });

  describe('generateRegistrationNumber', () => {
    it('should generate and return generated registration number', async () => {
      // arrange
      mockPrismaService.pasien.findUnique.mockReturnValueOnce(null);

      // act
      const testResult = await service.generateRegistrationNumber();

      // assert
      expect(typeof testResult === 'string').toEqual(true);
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledTimes(1);
    });

    it('should regenerate x times until find unregistered registration number', async () => {
      mockPrismaService.pasien.findUnique
        .mockReturnValueOnce(pasien)
        .mockReturnValueOnce(null);

      // act
      const testResult = await service.generateRegistrationNumber();

      // assert
      expect(typeof testResult === 'string').toEqual(true);
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasien.findUnique).toHaveBeenCalledTimes(2);
    });
  });
});

function reverseString(str: string) {
  const splittedString = str.split('');

  const reverseArray = splittedString.reverse();

  const joinedArray = reverseArray.join('');

  return joinedArray;
}
