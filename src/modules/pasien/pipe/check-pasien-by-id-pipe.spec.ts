import { NotFoundException } from '@nestjs/common';
import { Pasien } from '@prisma/client';
import { randomString, prefixRandomString } from '../../../common/functions';
import { PasienService } from '../pasien.service';
import { CheckPasienByIdPipe } from './check-pasien-by-id.pipe';

describe('CheckPasienByIdPipe', () => {
  let pipe: CheckPasienByIdPipe;

  const mockPasienService = {
    pasien: jest.fn(),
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

  beforeEach(() => {
    pipe = new CheckPasienByIdPipe(
      mockPasienService as unknown as PasienService,
    );
  });

  afterEach(() => {
    mockPasienService.pasien.mockClear();
  });

  it('should return the value when pasien is found', async () => {
    // arrange
    mockPasienService.pasien.mockImplementationOnce((args) =>
      pasiens.find((pasien) => pasien.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(pasiens[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(pasiens[0].id);
    expect(mockPasienService.pasien).toHaveBeenCalled();
    expect(mockPasienService.pasien).toHaveBeenCalledTimes(1);
    expect(mockPasienService.pasien).toHaveBeenCalledWith({
      where: {
        id: pasiens[0].id,
      },
    });
  });

  it('should throw NotFoundException when pasien is not found', async () => {
    // arrange
    mockPasienService.pasien.mockImplementationOnce((args) =>
      pasiens.find((pasien) => pasien.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockPasienService.pasien).toHaveBeenCalled();
    expect(mockPasienService.pasien).toHaveBeenCalledTimes(1);
    expect(mockPasienService.pasien).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});

function reverseString(str: string) {
  const splittedString = str.split('');

  const reverseArray = splittedString.reverse();

  const joinedArray = reverseArray.join('');

  return joinedArray;
}
