import { NotFoundException } from '@nestjs/common';
import { Diagnosa } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IDiagnosaService } from '../interfaces';
import { CheckDiagnosaByIdPipe } from './check-diagnosa-by-id.pipe';

describe('CheckDiagnosaByIdPipe', () => {
  let pipe: CheckDiagnosaByIdPipe;

  const mockDiagnosaService = {
      diagnosa: jest.fn(),
    },
    hasilPeriksaId = randomString(36),
    diagnosa: Diagnosa = {
      id: randomString(36),
      nama: 'malaria',
      hasilPeriksaId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    diagnosas: Diagnosa[] = [
      diagnosa,
      {
        id: randomString(36),
        nama: 'flu',
        hasilPeriksaId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

  beforeEach(() => {
    pipe = new CheckDiagnosaByIdPipe(
      mockDiagnosaService as unknown as IDiagnosaService,
    );
  });

  afterEach(() => {
    mockDiagnosaService.diagnosa.mockClear();
  });

  it('should return the value when diagnosa is found', async () => {
    // arrange
    mockDiagnosaService.diagnosa.mockImplementationOnce((args) =>
      diagnosas.find((diagnosa) => diagnosa.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(diagnosa.id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(diagnosa.id);
    expect(mockDiagnosaService.diagnosa).toHaveBeenCalledTimes(1);
    expect(mockDiagnosaService.diagnosa).toHaveBeenCalledWith({
      where: {
        id: diagnosa.id,
      },
    });
  });

  it('should throw NotFoundException when diagnosa is not found', async () => {
    // arrange
    mockDiagnosaService.diagnosa.mockImplementationOnce((args) =>
      diagnosas.find((diagnosa) => diagnosa.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockDiagnosaService.diagnosa).toHaveBeenCalled();
    expect(mockDiagnosaService.diagnosa).toHaveBeenCalledTimes(1);
    expect(mockDiagnosaService.diagnosa).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
