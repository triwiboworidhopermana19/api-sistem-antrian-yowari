import { NotFoundException } from '@nestjs/common';
import { PasienAnak } from '@prisma/client';
import { randomString, prefixRandomString } from '../../../common/functions';
import { PasienAnakService } from '../pasien-anak.service';
import { CheckPasienAnakByIdPipe } from './check-pasien-anak-by-id.pipe';

describe('CheckPasienAnakByIdPipe', () => {
  let pipe: CheckPasienAnakByIdPipe;

  const mockPasienAnakService = {
    pasienAnak: jest.fn(),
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

  beforeEach(() => {
    pipe = new CheckPasienAnakByIdPipe(
      mockPasienAnakService as unknown as PasienAnakService,
    );
  });

  afterEach(() => {
    mockPasienAnakService.pasienAnak.mockClear();
  });

  it('should return the value when pasien anak is found', async () => {
    // arrange
    mockPasienAnakService.pasienAnak.mockImplementationOnce((args) =>
      pasienAnaks.find((pasienAnak) => pasienAnak.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(pasienAnaks[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(pasienAnaks[0].id);
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalled();
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledTimes(1);
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledWith({
      where: {
        id: pasienAnaks[0].id,
      },
    });
  });

  it('should throw NotFoundException when pasien anak is not found', async () => {
    // arrange
    mockPasienAnakService.pasienAnak.mockImplementationOnce((args) =>
      pasienAnaks.find((pasienAnak) => pasienAnak.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalled();
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledTimes(1);
    expect(mockPasienAnakService.pasienAnak).toHaveBeenCalledWith({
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
