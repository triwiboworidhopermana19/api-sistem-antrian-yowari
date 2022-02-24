import { NotFoundException } from '@nestjs/common';
import { Dokter } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IDokterService } from '../interfaces';
import { CheckDokterByIdPipe } from './check-dokter-by-id.pipe';

describe('CheckDokterByIdPipe', () => {
  let pipe: CheckDokterByIdPipe;

  const mockDokterService = {
    dokter: jest.fn(),
  };

  const dokters: Dokter[] = [
    {
      id: randomString(36),
      spesialisId: randomString(36),
      poliklinikId: randomString(36),
      nip: '0123456789012345',
      agama: 'ISLAM',
      asal: 'jayapura',
      email: 'example@mail.com',
      golDarah: 'A',
      jenisKelamin: 'L',
      namaLengkap: 'example',
      noTelp: '081392515999',
      pendidikan: null,
      photo: 'https://picsum.photos/200',
      suku: 'jawa',
      tempatLahir: 'jayapura',
      tglLahir: new Date(1985, 4, 3),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    pipe = new CheckDokterByIdPipe(
      mockDokterService as unknown as IDokterService,
    );
  });

  afterEach(() => {
    mockDokterService.dokter.mockClear();
  });

  it('should return the value when dokter is found', async () => {
    // arrange
    mockDokterService.dokter.mockImplementationOnce((args) =>
      dokters.find((dokter) => dokter.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(dokters[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(dokters[0].id);
    expect(mockDokterService.dokter).toHaveBeenCalled();
    expect(mockDokterService.dokter).toHaveBeenCalledTimes(1);
    expect(mockDokterService.dokter).toHaveBeenCalledWith({
      where: {
        id: dokters[0].id,
      },
    });
  });

  it('should throw NotFoundException when dokter is not found', async () => {
    // arrange
    mockDokterService.dokter.mockImplementationOnce((args) =>
      dokters.find((dokter) => dokter.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockDokterService.dokter).toHaveBeenCalled();
    expect(mockDokterService.dokter).toHaveBeenCalledTimes(1);
    expect(mockDokterService.dokter).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
