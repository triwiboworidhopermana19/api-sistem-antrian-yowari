import { NotFoundException } from '@nestjs/common';
import { Distrik } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IDistrikService } from '../interfaces';
import { CheckDistrikByIdPipe } from './check-distrik-by-id.pipe';

describe('CheckDistrikByIdPipe', () => {
  let pipe: CheckDistrikByIdPipe;

  const mockDistrikService = {
    distrik: jest.fn(),
  };

  const distriks: Distrik[] = [
    {
      id: randomString(36),
      nama: 'demta',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    pipe = new CheckDistrikByIdPipe(
      mockDistrikService as unknown as IDistrikService,
    );
  });

  afterEach(() => {
    mockDistrikService.distrik.mockClear();
  });

  it('should return the value when distrik is found', async () => {
    // arrange
    mockDistrikService.distrik.mockImplementationOnce((args) =>
      distriks.find((distrik) => distrik.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(distriks[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(distriks[0].id);
    expect(mockDistrikService.distrik).toHaveBeenCalled();
    expect(mockDistrikService.distrik).toHaveBeenCalledTimes(1);
    expect(mockDistrikService.distrik).toHaveBeenCalledWith({
      where: {
        id: distriks[0].id,
      },
    });
  });

  it('should throw NotFoundException when distrik is not found', async () => {
    // arrange
    mockDistrikService.distrik.mockImplementationOnce((args) =>
      distriks.find((distrik) => distrik.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockDistrikService.distrik).toHaveBeenCalled();
    expect(mockDistrikService.distrik).toHaveBeenCalledTimes(1);
    expect(mockDistrikService.distrik).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
