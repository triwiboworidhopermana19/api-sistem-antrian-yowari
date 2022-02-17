import { Spesialis } from '.prisma/client';
import { NotFoundException } from '@nestjs/common';
import { randomString } from '../../../common/functions';
import { ISpesialisService } from '../interfaces';
import { CheckSpesialisByIdPipe } from './check-spesialis-by-id.pipe';

describe('CheckSpesialisByIdPipe', () => {
  let pipe: CheckSpesialisByIdPipe;

  const mockSpesialisService = {
    specialist: jest.fn(),
  };

  const specialist: Spesialis = {
    id: randomString(36),
    kode: '001',
    nama: 'penyakit dalam',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const specialists: Spesialis[] = [
    specialist,
    {
      id: randomString(36),
      kode: '002',
      nama: 'anak',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    pipe = new CheckSpesialisByIdPipe(
      mockSpesialisService as unknown as ISpesialisService,
    );
  });

  afterEach(() => {
    mockSpesialisService.specialist.mockClear();
  });

  it('should return the value when specialist is found', async () => {
    // arrange
    mockSpesialisService.specialist.mockImplementationOnce((args) =>
      specialists.find((specialist) => specialist.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(specialists[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(specialists[0].id);
    expect(mockSpesialisService.specialist).toHaveBeenCalled();
    expect(mockSpesialisService.specialist).toHaveBeenCalledTimes(1);
    expect(mockSpesialisService.specialist).toHaveBeenCalledWith({
      where: {
        id: specialists[0].id,
      },
    });
  });

  it('should throw NotFoundException when specialist is not found', async () => {
    // arrange
    mockSpesialisService.specialist.mockImplementationOnce((args) =>
      specialists.find((specialist) => specialist.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockSpesialisService.specialist).toHaveBeenCalled();
    expect(mockSpesialisService.specialist).toHaveBeenCalledTimes(1);
    expect(mockSpesialisService.specialist).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
