import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { JadwalPraktekController } from './jadwal-praktek.controller';
import { JadwalPraktekService } from './jadwal-praktek.service';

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

describe('JadwalPraktekController', () => {
  let controller: JadwalPraktekController;

  const mockJadwalPraktekService = {
    createJadwalPraktek: jest.fn(),
    jadwalPraktek: jest.fn(),
    jadwalPrakteks: jest.fn(),
    updateJadwalPraktek: jest.fn(),
    deleteJadwalPraktek: jest.fn(),
  };

  const dokterId = randomString(36);

  const randomId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: JadwalPraktekService,
          useValue: mockJadwalPraktekService,
        },
      ],
      controllers: [JadwalPraktekController],
    }).compile();

    controller = module.get<JadwalPraktekController>(JadwalPraktekController);
  });

  afterEach(() => {
    for (const key in mockJadwalPraktekService) {
      mockJadwalPraktekService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createJadwalPraktek', () => {
    it('should call createJadwalPraktek from JadwalPraktekService', async () => {
      // act
      await controller.createJadwalPraktek({
        jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
        jamSelesai: DateUtil.setHour(17).setMinute(0).setSecond(0).getDate(),
        hari: 'senin',
        dokterId,
        kuota: 40,
      });

      // assert
      expect(mockJadwalPraktekService.createJadwalPraktek).toHaveBeenCalled();
      expect(
        mockJadwalPraktekService.createJadwalPraktek,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPraktekService.createJadwalPraktek).toHaveBeenCalledWith(
        {
          data: {
            jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
            jamSelesai: DateUtil.setHour(17)
              .setMinute(0)
              .setSecond(0)
              .getDate(),
            hari: 'senin',
            dokter: {
              connect: {
                id: dokterId,
              },
            },
            kapasitasAntrian: {
              create: {
                kuota: 40,
              },
            },
          },
        },
      );
    });
  });

  describe('jadwalPraktek', () => {
    it('should call jadwalPraktek from JadwalPraktekService', async () => {
      // act
      await controller.jadwalPraktek(randomId);

      // assert
      expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalled();
      expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledTimes(1);
      expect(mockJadwalPraktekService.jadwalPraktek).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('jadwalPrakteks', () => {
    it('should call jadwalPrakteks from JadwalPraktekService', async () => {
      // act
      await controller.jadwalPrakteks({
        skip: 0,
        take: 100,
        order: [
          {
            id: 'desc',
          },
        ],
      });

      // assert
      expect(mockJadwalPraktekService.jadwalPrakteks).toHaveBeenCalled();
      expect(mockJadwalPraktekService.jadwalPrakteks).toHaveBeenCalledTimes(1);
      expect(mockJadwalPraktekService.jadwalPrakteks).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            id: 'desc',
          },
        ],
      });
    });
  });

  describe('updateJadwalPraktek', () => {
    it('should call updateJadwalPraktek from JadwalPraktekService', async () => {
      // act
      await controller.updateJadwalPraktek(randomId, {
        hari: 'kamis',
      });

      // assert
      expect(mockJadwalPraktekService.updateJadwalPraktek).toHaveBeenCalled();
      expect(
        mockJadwalPraktekService.updateJadwalPraktek,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPraktekService.updateJadwalPraktek).toHaveBeenCalledWith(
        {
          data: {
            hari: 'kamis',
          },
          where: {
            id: randomId,
          },
        },
      );
    });
  });

  describe('deleteJadwalPraktek', () => {
    it('should call deleteJadwalPraktek from JadwalPraktekService', async () => {
      // act
      await controller.deleteJadwalPraktek(randomId);

      // assert
      expect(mockJadwalPraktekService.deleteJadwalPraktek).toHaveBeenCalled();
      expect(
        mockJadwalPraktekService.deleteJadwalPraktek,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPraktekService.deleteJadwalPraktek).toHaveBeenCalledWith(
        {
          where: {
            id: randomId,
          },
        },
      );
    });
  });
});
