import { NotFoundException } from '@nestjs/common';
import { JadwalPeriksa } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IJadwalPeriksaService } from '../interfaces';
import { CheckJadwalPeriksaByIdPipe } from './check-jadwal-periksa-by-id.pipe';

describe('CheckJadwalPeriksaByIdPipe', () => {
  let pipe: CheckJadwalPeriksaByIdPipe;

  const mockJadwalPeriksaService = {
    jadwalPeriksa: jest.fn(),
  };

  const fakeDate = new Date();

  const fakeId = randomString(36);

  const fakeTgl = new Date(Date.now());

  const jadwalPeriksa: JadwalPeriksa = {
    id: randomString(36),
    hari: 'senin',
    tgl: fakeTgl,
    createdAt: fakeDate,
    updatedAt: fakeDate,
  };

  const jadwalPeriksas: JadwalPeriksa[] = [
    jadwalPeriksa,
    {
      id: randomString(36),
      hari: 'senin',
      tgl: fakeTgl,
      createdAt: fakeDate,
      updatedAt: fakeDate,
    },
  ];

  beforeEach(() => {
    pipe = new CheckJadwalPeriksaByIdPipe(
      mockJadwalPeriksaService as unknown as IJadwalPeriksaService,
    );
  });

  afterEach(() => {
    mockJadwalPeriksaService.jadwalPeriksa.mockClear();
  });

  it('should return the value when jadwal periksa is found', async () => {
    // arrange
    mockJadwalPeriksaService.jadwalPeriksa.mockImplementationOnce((args) =>
      jadwalPeriksas.find(
        (jadwalPeriksa) => jadwalPeriksa.id === args.where.id,
      ),
    );

    // act
    const testResult = await pipe.transform(jadwalPeriksas[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(jadwalPeriksas[0].id);
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalled();
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledTimes(1);
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledWith({
      where: {
        id: jadwalPeriksas[0].id,
      },
    });
  });

  it('should throw NotFoundException when jadwal periksa is not found', async () => {
    // arrange
    mockJadwalPeriksaService.jadwalPeriksa.mockImplementationOnce((args) =>
      jadwalPeriksas.find(
        (jadwalPeriksa) => jadwalPeriksa.id === args.where.id,
      ),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalled();
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledTimes(1);
    expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
