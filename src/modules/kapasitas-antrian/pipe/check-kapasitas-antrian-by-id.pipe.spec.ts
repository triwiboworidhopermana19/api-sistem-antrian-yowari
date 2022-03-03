import { NotFoundException } from '@nestjs/common';
import { KapasitasAntrian } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IKapasitasAntrianService } from '../interfaces';
import { CheckKapasitasAntrianByIdPipe } from './check-kapasitas-antrian-by-id.pipe';

describe('CheckKapasitasAntrianByIdPipe', () => {
  let pipe: CheckKapasitasAntrianByIdPipe;

  const mockKapasitasAntrianService = {
    kapasitasAntrian: jest.fn(),
  };

  const jadwalPraktekId = randomString(36);

  const kapasitasAntrian: KapasitasAntrian = {
    id: randomString(36),
    kuota: 40,
    jadwalPraktekId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const kapasitasAntrians: KapasitasAntrian[] = [
    kapasitasAntrian,
    {
      id: randomString(36),
      kuota: 40,
      jadwalPraktekId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    pipe = new CheckKapasitasAntrianByIdPipe(
      mockKapasitasAntrianService as unknown as IKapasitasAntrianService,
    );
  });

  afterEach(() => {
    mockKapasitasAntrianService.kapasitasAntrian.mockClear();
  });

  it('should return the value when kapasitas antrian is found', async () => {
    // arrange
    mockKapasitasAntrianService.kapasitasAntrian.mockImplementationOnce(
      (args) =>
        kapasitasAntrians.find(
          (kapasitasAntrian) => kapasitasAntrian.id === args.where.id,
        ),
    );

    // act
    const testResult = await pipe.transform(kapasitasAntrians[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(kapasitasAntrians[0].id);
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalled();
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledTimes(
      1,
    );
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledWith({
      where: {
        id: kapasitasAntrians[0].id,
      },
    });
  });

  it('should throw NotFoundException when kapasitas antrian is not found', async () => {
    // arrange
    mockKapasitasAntrianService.kapasitasAntrian.mockImplementationOnce(
      (args) =>
        kapasitasAntrians.find(
          (kapasitasAntrian) => kapasitasAntrian.id === args.where.id,
        ),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalled();
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledTimes(
      1,
    );
    expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
