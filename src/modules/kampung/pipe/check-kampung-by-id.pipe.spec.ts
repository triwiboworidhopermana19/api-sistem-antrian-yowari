import { NotFoundException } from '@nestjs/common';
import { Kampung } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IKampungService } from '../interfaces';
import { CheckKampungByIdPipe } from './check-kampung-by-id.pipe';

describe('CheckKampungByIdPipe', () => {
  let pipe: CheckKampungByIdPipe;

  const mockKampungService = {
    kampung: jest.fn(),
  };

  const kampungs: Kampung[] = [
    {
      id: randomString(36),
      nama: 'yahim',
      rt: '003',
      rw: '002',
      distrikId: randomString(36),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    pipe = new CheckKampungByIdPipe(
      mockKampungService as unknown as IKampungService,
    );
  });

  afterEach(() => {
    mockKampungService.kampung.mockClear();
  });

  it('should return the value when kampung is found', async () => {
    // arrange
    mockKampungService.kampung.mockImplementationOnce((args) =>
      kampungs.find((kampung) => kampung.id === args.where.id),
    );

    // act
    const testResult = await pipe.transform(kampungs[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(kampungs[0].id);
    expect(mockKampungService.kampung).toHaveBeenCalled();
    expect(mockKampungService.kampung).toHaveBeenCalledTimes(1);
    expect(mockKampungService.kampung).toHaveBeenCalledWith({
      where: {
        id: kampungs[0].id,
      },
    });
  });

  it('should throw NotFoundException when kampung is not found', async () => {
    // arrange
    mockKampungService.kampung.mockImplementationOnce((args) =>
      kampungs.find((kampung) => kampung.id === args.where.id),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockKampungService.kampung).toHaveBeenCalled();
    expect(mockKampungService.kampung).toHaveBeenCalledTimes(1);
    expect(mockKampungService.kampung).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
