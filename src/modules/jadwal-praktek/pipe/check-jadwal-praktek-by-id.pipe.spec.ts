import { NotFoundException } from '@nestjs/common';
import { JadwalPraktek } from '@prisma/client';
import { randomString } from '../../../common/functions';
import { IJadwalPraktekService } from '../interfaces';
import { CheckJadwalPraktekByIdPipe } from './check-jadwal-praktek-by-id.pipe';

class DateUtil {
  private static date = new Date();

  static setHour(hour: number) {
    this.date.setHours(hour);

    return this;
  }

  static setMinute(minute: number) {
    this.date.setMinutes(minute);

    return this;
  }

  static setSecond(second: number) {
    this.date.setSeconds(second);

    return this;
  }

  static getDate() {
    return this.date;
  }
}

describe('CheckJadwalPraktekByIdPipe', () => {
  let pipe: CheckJadwalPraktekByIdPipe;

  const mockJadwalPraktekService = {
    jadwalPraktek: jest.fn(),
  };

  const fakeDate = new Date();

  const dokterId = randomString(36);

  const jadwalPraktek: JadwalPraktek = {
    id: randomString(36),
    jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
    jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
    hari: 'senin',
    dokterId,
    createdAt: fakeDate,
    updatedAt: fakeDate,
  };

  const jadwalPrakteks: JadwalPraktek[] = [
    jadwalPraktek,
    {
      id: randomString(36),
      jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
      jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
      hari: 'selasa',
      dokterId,
      createdAt: fakeDate,
      updatedAt: fakeDate,
    },
  ];

  beforeEach(() => {
    pipe = new CheckJadwalPraktekByIdPipe(
      mockJadwalPraktekService as unknown as IJadwalPraktekService,
    );
  });

  afterEach(() => {
    mockJadwalPraktekService.jadwalPraktek.mockClear();
  });

  it('should return the value when jadwal praktek is found', async () => {
    // arrange
    mockJadwalPraktekService.jadwalPraktek.mockImplementationOnce((args) =>
      jadwalPrakteks.find(
        (jadwalPraktek) => jadwalPraktek.id === args.where.id,
      ),
    );

    // act
    const testResult = await pipe.transform(jadwalPrakteks[0].id, {
      type: 'param',
    });

    // assert
    expect(testResult).toEqual(jadwalPrakteks[0].id);
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalled();
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledTimes(1);
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledWith({
      where: {
        id: jadwalPrakteks[0].id,
      },
    });
  });

  it('should throw NotFoundException when jadwal praktek is not found', async () => {
    // arrange
    mockJadwalPraktekService.jadwalPraktek.mockImplementationOnce((args) =>
      jadwalPrakteks.find(
        (jadwalPraktek) => jadwalPraktek.id === args.where.id,
      ),
    );

    const id = randomString(36);

    // act
    const testResult = pipe.transform(id, {
      type: 'param',
    });

    // assert
    await expect(testResult).rejects.toThrowError(NotFoundException);
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalled();
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledTimes(1);
    expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledWith({
      where: {
        id,
      },
    });
  });
});
