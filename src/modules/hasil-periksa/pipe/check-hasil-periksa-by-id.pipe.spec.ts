import { NotFoundException } from '@nestjs/common';
import { HasilPeriksa } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IHasilPeriksaService } from '../interfaces';
import { CheckHasilPeriksaByIdPipe } from './check-hasil-periksa-by-id.pipe';

describe('CheckHasilPeriksaByIdPipe', () => {
  let pipe: CheckHasilPeriksaByIdPipe;

  const mockHasilPeriksaService = {
      hasilPeriksa: jest.fn(),
    },
    createdAt = new Date(),
    updatedAt = new Date(),
    hasilPeriksa: HasilPeriksa = {
      id: randomString(36),
      catatanDokter: 'Istirahat yang cukup',
      pasienAntrianId: randomString(36),
      createdAt,
      updatedAt,
    },
    hasilPeriksas: HasilPeriksa[] = [
      hasilPeriksa,
      {
        id: randomString(36),
        catatanDokter: 'Istirahat yang cukup',
        pasienAntrianId: randomString(36),
        createdAt,
        updatedAt,
      },
    ];

  beforeEach(() => {
    pipe = new CheckHasilPeriksaByIdPipe(
      mockHasilPeriksaService as unknown as IHasilPeriksaService,
    );
  });

  afterEach(() => {
    mockHasilPeriksaService.hasilPeriksa.mockClear();
  });

  it('should return the value when hasil periksa is found', async () => {
    // arrange
    mockHasilPeriksaService.hasilPeriksa.mockImplementationOnce((args) =>
      hasilPeriksas.find((hasilPeriksa) => hasilPeriksa.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(hasilPeriksa.id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(hasilPeriksa.id);
    expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledTimes(1);
    expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledWith({
      where: {
        id: hasilPeriksa.id,
      },
    });
  });

  it('should throw NotFoundException when hasil periksa is not found', async () => {
    // arrange
    mockHasilPeriksaService.hasilPeriksa.mockImplementationOnce((args) =>
      hasilPeriksas.find((hasilPeriksa) => hasilPeriksa.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalled();
    expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledTimes(1);
    expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
