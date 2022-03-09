import { NotFoundException } from '@nestjs/common';
import { ResepObat } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IResepObatService } from '../interfaces';
import { CheckResepObatByIdPipe } from './check-resep-obat-by-id.pipe';

describe('CheckResepObatByIdPipe', () => {
  let pipe: CheckResepObatByIdPipe;

  const mockResepObatService = {
      resepObat: jest.fn(),
    },
    hasilPeriksaId = randomString(36),
    resepObat: ResepObat = {
      id: randomString(36),
      nama: 'example',
      anjuran: 3,
      pemakaian: '2x sebelum makan dan 1x sesudah makan',
      hasilPeriksaId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    resepObats: ResepObat[] = [resepObat];

  beforeEach(() => {
    pipe = new CheckResepObatByIdPipe(
      mockResepObatService as unknown as IResepObatService,
    );
  });

  afterEach(() => {
    mockResepObatService.resepObat.mockClear();
  });

  it('should return the value when resep obat is found', async () => {
    // arrange
    mockResepObatService.resepObat.mockImplementationOnce((args) =>
      resepObats.find((resepObat) => resepObat.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(resepObat.id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(resepObat.id);
    expect(mockResepObatService.resepObat).toHaveBeenCalledTimes(1);
    expect(mockResepObatService.resepObat).toHaveBeenCalledWith({
      where: {
        id: resepObat.id,
      },
    });
  });

  it('should throw NotFoundException when resep obat is not found', async () => {
    // arrange
    mockResepObatService.resepObat.mockImplementationOnce((args) =>
      resepObats.find((resepObat) => resepObat.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockResepObatService.resepObat).toHaveBeenCalled();
    expect(mockResepObatService.resepObat).toHaveBeenCalledTimes(1);
    expect(mockResepObatService.resepObat).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
