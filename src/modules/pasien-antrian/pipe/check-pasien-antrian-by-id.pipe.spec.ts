import { NotFoundException } from '@nestjs/common';
import { PasienAntrian } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IPasienAntrianService } from '../interfaces';
import { CheckPasienAntrianByIdPipe } from './check-pasien-antrian-by-id.pipe';

describe('CheckPasienAntrianByIdPipe', () => {
  let pipe: CheckPasienAntrianByIdPipe;

  const mockPasienAntrianService = {
    pasienAntrian: jest.fn(),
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

  beforeEach(() => {
    pipe = new CheckPasienAntrianByIdPipe(
      mockPasienAntrianService as unknown as IPasienAntrianService,
    );
  });

  afterEach(() => {
    mockPasienAntrianService.pasienAntrian.mockClear();
  });

  it('should return the value when pasien antrian is found', async () => {
    // arrange
    mockPasienAntrianService.pasienAntrian.mockImplementationOnce((args) =>
      pasienAntrians.find(
        (pasienAntrian) => pasienAntrian.id === args.where.id,
      ),
    );

    // act
    const testResult = await pipe.transform(pasienAntrians[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(pasienAntrians[0].id);
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalled();
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledTimes(1);
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledWith({
      where: {
        id: pasienAntrians[0].id,
      },
    });
  });

  it('should throw NotFoundException when pasien antrian is not found', async () => {
    // arrange
    mockPasienAntrianService.pasienAntrian.mockImplementationOnce((args) =>
      pasienAntrians.find(
        (pasienAntrian) => pasienAntrian.id === args.where.id,
      ),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalled();
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledTimes(1);
    expect(mockPasienAntrianService.pasienAntrian).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
