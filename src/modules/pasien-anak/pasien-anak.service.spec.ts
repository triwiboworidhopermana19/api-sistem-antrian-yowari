import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PasienAnak } from '@prisma/client';
import {
  PrismaClientKnownRequestError,
  PrismaClientRustPanicError,
} from '@prisma/client/runtime';
import { prefixRandomString, randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
import { PasienAnakService } from './pasien-anak.service';

describe('PasienService', () => {
  let service: PasienAnakService;

  const mockPrismaService = {
    pasienAnak: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const pasienAnak: PasienAnak = {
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
    namaWali: 'example',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const pasienAnaks: PasienAnak[] = [
    pasienAnak,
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
      namaWali: 'example',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [PasienAnakService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<PasienAnakService>(PasienAnakService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.pasienAnak) {
      mockPrismaService.pasienAnak[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPasienAnak', () => {
    it('should create pasien anak and return created pasien anak', async () => {
      // arrange
      mockPrismaService.pasienAnak.create.mockResolvedValueOnce(pasienAnak);

      // act
      const testResult = await service.createPasienAnak({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAnak);
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });
    });

    it('should not create pasien anak when pasien anak nik already registered', async () => {
      // arrange
      mockPrismaService.pasienAnak.create.mockImplementationOnce((args) => {
        if (
          pasienAnaks.find((pasienAnak) => pasienAnak.nik === args.data.nik)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasienAnak.nik',
            'P2002',
            '3.8.1',
          );
        }
      });
      // act
      const testResult = service.createPasienAnak({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });
    });

    it('should not create pasien anak when pasien anak email already registered', async () => {
      // arrange
      const registrationNumber = prefixRandomString('YWR', 6);

      mockPrismaService.pasienAnak.create.mockImplementationOnce((args) => {
        if (
          pasienAnaks.find((pasienAnak) => pasienAnak.email === args.data.email)
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasienAnak.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.createPasienAnak({
        data: {
          noRegistrasi: registrationNumber,
          nik: reverseString('12345678909876543'),
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: registrationNumber,
          nik: reverseString('12345678909876543'),
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });
    });

    it('should not create pasien anak when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasienAnak.create.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot reach database or something like that
      );

      const testResult = service.createPasienAnak({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.create).toHaveBeenCalledWith({
        data: {
          noRegistrasi: pasienAnak.noRegistrasi,
          nik: '12345678909876543',
          namaLengkap: 'triwibowo ridho permana',
          tempatLahir: 'jayapura',
          tglLahir: pasienAnak.tglLahir,
          jenisKelamin: 'L',
          agama: 'ISLAM',
          golDarah: 'A',
          email: 'test@mail.com',
          asal: 'jayapura',
          suku: 'jawa',
          pendidikan: 'S1',
          noTelp: '081312345678',
          photo: 'https://picsum.photos/200',
          namaWali: 'example',
        },
      });
    });
  });

  describe('pasienAnak', () => {
    it('should find one pasien anak based on the given argument', async () => {
      // arrange
      mockPrismaService.pasienAnak.findUnique.mockResolvedValueOnce(pasienAnak);

      // act
      const testResult = await service.pasienAnak({
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAnak);
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledWith({
        where: {
          id: pasienAnak.id,
        },
      });
    });

    it('should return null or undefined when pasien anak with given argument is not found', async () => {
      // arrange
      const randomId = randomString(36);

      mockPrismaService.pasienAnak.findUnique.mockImplementation((args) => {
        if (args.where.id) {
          return pasienAnaks.find(
            (pasienAnak) => pasienAnak.id === args.where.id,
          );
        }

        if (args.where.noRegistrasi) {
          return pasienAnaks.find(
            (pasienAnak) => pasienAnak.noRegistrasi === args.where.noRegistrasi,
          );
        }

        if (args.where.email) {
          return pasienAnaks.find(
            (pasienAnak) => pasienAnak.email === args.where.email,
          );
        }
      });

      // act
      const testResult = await service.pasienAnak({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('pasienAnaks', () => {
    it('should return list of pasien anak', async () => {
      // arrange
      mockPrismaService.pasienAnak.findMany.mockResolvedValueOnce(pasienAnaks);

      // act
      const testResult = await service.pasienAnaks({
        skip: 0,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(pasienAnaks.length);
      expect(testResult).toEqual(pasienAnaks);
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalledWith({
        skip: 0,
      });
    });

    it('should return empty array when no pasien anak found in database', async () => {
      // arrange
      mockPrismaService.pasienAnak.findMany.mockImplementation((args) => {
        if (args.skip >= 100) {
          return [];
        }
      });

      // act
      const testResult = await service.pasienAnaks({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updatePasienAnak', () => {
    it('should update and return updated pasien', async () => {
      // arrange
      const updateData = {
        namaLengkap: 'updatednamalengkap',
      };

      const updatedPasienAnak = pasienAnak;

      updatedPasienAnak.namaLengkap = updateData.namaLengkap;

      mockPrismaService.pasienAnak.update.mockResolvedValueOnce(
        updatedPasienAnak,
      );

      // act
      const testResult = await service.updatePasienAnak({
        data: {
          ...updateData,
        },
        where: {
          id: updatedPasienAnak.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedPasienAnak);
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedPasienAnak.id,
        },
      });
    });

    it('should not update pasien anak when pasien nik already registered', async () => {
      // arrange
      mockPrismaService.pasienAnak.update.mockImplementationOnce((args) => {
        if (
          pasienAnaks.find(
            (pasienAnak) =>
              pasienAnak.nik === args.data.nik &&
              pasienAnak.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasienAnak.nik',
            'P2002',
            '3.8.1',
          );
        }
      });
      // act
      const testResult = service.updatePasienAnak({
        data: {
          nik: reverseString('12345678909876543'),
        },
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledWith({
        data: {
          nik: reverseString('12345678909876543'),
        },
        where: {
          id: pasienAnak.id,
        },
      });
    });

    it('should not update pasien anak when pasien anak email to be updated already registered', async () => {
      // arrange
      mockPrismaService.pasienAnak.update.mockImplementationOnce((args) => {
        if (
          pasienAnaks.find(
            (pasienAnak) =>
              pasienAnak.email === args.data.email &&
              pasienAnak.id !== args.where.id,
          )
        ) {
          throw new PrismaClientKnownRequestError(
            'Unique constraint failed on the pasienAnak.email',
            'P2002',
            '3.8.1',
          );
        }
      });

      // act
      const testResult = service.updatePasienAnak({
        data: {
          email: 'example@mail.com',
        },
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        UnprocessableEntityException,
      );
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledWith({
        data: {
          email: 'example@mail.com',
        },
        where: {
          id: pasienAnak.id,
        },
      });
    });

    it('should not update pasien anak when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.pasienAnak.update.mockRejectedValue(
        new PrismaClientRustPanicError('PANIC', '3.8.1'), // Unexpected error like cannot reach database or something like that
      );

      const testResult = service.updatePasienAnak({
        data: {
          tglLahir: new Date(1998, 9, 20),
        },
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.update).toHaveBeenCalledWith({
        data: {
          tglLahir: new Date(1998, 9, 20),
        },
        where: {
          id: pasienAnak.id,
        },
      });
    });
  });

  describe('deletePasienAnak', () => {
    it('should delete and return deleted pasien anak', async () => {
      // arrange
      mockPrismaService.pasienAnak.delete.mockImplementationOnce((args) => {
        const index = pasienAnaks.findIndex(
          (pasienAnak) => pasienAnak.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasienAnak = pasienAnaks[index];

          pasienAnaks.splice(index, 1);

          return deletedPasienAnak;
        }
      });

      // act
      const testResult = await service.deletePasienAnak({
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(pasienAnak);
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalledWith({
        where: {
          id: pasienAnak.id,
        },
      });
    });

    it('should not delete and return undefined when pasien anak with the given arguments is not found', async () => {
      // arrange
      mockPrismaService.pasienAnak.delete.mockImplementationOnce((args) => {
        const index = pasienAnaks.findIndex(
          (pasienAnak) => pasienAnak.id === args.where.id,
        );

        if (index > -1) {
          const deletedPasienAnak = pasienAnaks[index];

          pasienAnaks.splice(index, 1);

          return deletedPasienAnak;
        }
      });

      // act
      const testResult = await service.deletePasienAnak({
        where: {
          id: pasienAnak.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.pasienAnak.delete).toHaveBeenCalledWith({
        where: {
          id: pasienAnak.id,
        },
      });
    });
  });

  describe('generateRegistrationNumber', () => {
    it('should generate and return generated registration number', async () => {
      // arrange
      mockPrismaService.pasienAnak.findUnique.mockReturnValueOnce(null);

      // act
      const testResult = await service.generateRegistrationNumber();

      // assert
      expect(typeof testResult === 'string').toEqual(true);
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledTimes(1);
    });

    it('should regenerate x times until find unregistered registration number', async () => {
      mockPrismaService.pasienAnak.findUnique
        .mockReturnValueOnce(pasienAnak)
        .mockReturnValueOnce(null);

      // act
      const testResult = await service.generateRegistrationNumber();

      // assert
      expect(typeof testResult === 'string').toEqual(true);
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.pasienAnak.findUnique).toHaveBeenCalledTimes(2);
    });
  });
});

function reverseString(str: string) {
  const splittedString = str.split('');

  const reverseArray = splittedString.reverse();

  const joinedArray = reverseArray.join('');

  return joinedArray;
}
