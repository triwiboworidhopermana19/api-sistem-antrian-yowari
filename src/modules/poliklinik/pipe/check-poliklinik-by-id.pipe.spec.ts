import { NotFoundException } from '@nestjs/common';
import { Poliklinik } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IPoliklinikService } from '../interfaces';
import { CheckPoliklinikByIdPipe } from './check-poliklinik-by-id.pipe';

describe('CheckPoliklinikByIdPipe', () => {
  let pipe: CheckPoliklinikByIdPipe;

  const poliklinik: Poliklinik = {
    id: randomString(36),
    nama: 'anak',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const polikliniks: Poliklinik[] = [
    poliklinik,
    {
      id: randomString(36),
      nama: 'kebidanan',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockPoliklinikService = {
    poliklinik: jest.fn(),
  };

  beforeEach(() => {
    pipe = new CheckPoliklinikByIdPipe(
      mockPoliklinikService as unknown as IPoliklinikService,
    );
  });

  afterEach(() => {
    mockPoliklinikService.poliklinik.mockClear();
  });

  it('should return the value when poliklinik is found', async () => {
    // arrange
    mockPoliklinikService.poliklinik.mockImplementationOnce((args) =>
      polikliniks.find((poliklinik) => poliklinik.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(polikliniks[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(polikliniks[0].id);
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalled();
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalledTimes(1);
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalledWith({
      where: {
        id: polikliniks[0].id,
      },
    });
  });

  it('should throw NotFoundException when poliklinik is not found', async () => {
    // arrange
    mockPoliklinikService.poliklinik.mockImplementationOnce((args) =>
      polikliniks.find((poliklinik) => poliklinik.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalled();
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalledTimes(1);
    expect(mockPoliklinikService.poliklinik).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
