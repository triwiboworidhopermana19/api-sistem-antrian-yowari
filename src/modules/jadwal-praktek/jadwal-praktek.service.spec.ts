import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JadwalPraktek } from '@prisma/client';
import { PrismaClientRustPanicError } from '@prisma/client/runtime';
import { randomString } from '../../common/functions';
import { PrismaModule, PrismaService } from '../prisma';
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

describe('JadwalPraktekService', () => {
  let service: JadwalPraktekService;

  const mockPrismaService = {
    jadwalPraktek: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const fakeDate = new Date();

  const dokterId = randomString(36);

  const randomId = randomString(36);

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [JadwalPraktekService],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<JadwalPraktekService>(JadwalPraktekService);
  });

  afterEach(() => {
    for (const key in mockPrismaService.jadwalPraktek) {
      mockPrismaService.jadwalPraktek[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createJadwalPraktek', () => {
    it('should create and return created jadwal praktek', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.create.mockResolvedValueOnce(
        jadwalPraktek,
      );

      // act
      const testResult = await service.createJadwalPraktek({
        data: {
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
          hari: 'senin',
          dokterId,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPraktek);
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalledWith({
        data: {
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
          hari: 'senin',
          dokterId,
        },
      });
    });

    it('should not create jadwal praktek when encounter unexpected error', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.create.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.createJadwalPraktek({
        data: {
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
          hari: 'selasa',
          dokterId,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.create).toHaveBeenCalledWith({
        data: {
          jamMulai: DateUtil.setHour(8).setMinute(0).setSecond(0).getDate(),
          jamSelesai: DateUtil.setHour(15).setMinute(0).setSecond(0).getDate(),
          hari: 'selasa',
          dokterId,
        },
      });
    });
  });

  describe('jadwalPraktek', () => {
    it('should return one jadwal praktek based on the given arguments', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.findUnique.mockResolvedValueOnce(
        jadwalPraktek,
      );

      // act
      const testResult = await service.jadwalPraktek({
        where: {
          id: jadwalPraktek.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPraktek);
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalledWith({
        where: {
          id: jadwalPraktek.id,
        },
      });
    });

    it('should return null or undefined when no jadwal praktek found based on the given arguments', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.findUnique.mockImplementationOnce(
        (args) => {
          if (args.where.id) {
            return jadwalPrakteks.find(
              (jadwalPraktek) => jadwalPraktek.id === args.where.id,
            );
          }
        },
      );

      // act
      const testResult = await service.jadwalPraktek({
        where: {
          id: randomId,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalledTimes(
        1,
      );
      expect(mockPrismaService.jadwalPraktek.findUnique).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('jadwalPrakteks', () => {
    it('should return list of jadwal praktek', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.findMany.mockResolvedValueOnce(
        jadwalPrakteks,
      );

      // act
      const testResult = await service.jadwalPrakteks({
        skip: 0,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(jadwalPrakteks.length);
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
      });
    });

    it('should return empty array when no jadwal praktek found in database', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.findMany.mockImplementationOnce(
        (args) => {
          if (args.skip >= 100) {
            return [];
          }
        },
      );

      // act
      const testResult = await service.jadwalPrakteks({
        skip: 100,
        take: 100,
      });

      // assert
      expect(testResult).toBeInstanceOf(Array);
      expect(testResult.length).toEqual(0);
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.findMany).toHaveBeenCalledWith({
        skip: 100,
        take: 100,
      });
    });
  });

  describe('updateJadwalPraktek', () => {
    it('should update and return updated jadwal praktek', async () => {
      // arrange
      const updateData = {
        hari: "jum'at",
      };

      const updatedJadwalPraktek = jadwalPraktek;

      updatedJadwalPraktek.hari = updateData.hari;

      mockPrismaService.jadwalPraktek.update.mockResolvedValueOnce(
        updatedJadwalPraktek,
      );

      // act
      const testResult = await service.updateJadwalPraktek({
        data: {
          ...updateData,
        },
        where: {
          id: updatedJadwalPraktek.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(updatedJadwalPraktek);
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: updatedJadwalPraktek.id,
        },
      });
    });

    it('should not update when encounter unexpected error', async () => {
      // arrange
      const updateData = {
        hari: "jum'at",
      };

      mockPrismaService.jadwalPraktek.update.mockRejectedValueOnce(
        new PrismaClientRustPanicError('PANIC', '3.8.1'),
      );

      // act
      const testResult = service.updateJadwalPraktek({
        data: {
          ...updateData,
        },
        where: {
          id: jadwalPraktek.id,
        },
      });

      // assert
      await expect(testResult).rejects.toThrowError(
        InternalServerErrorException,
      );
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.update).toHaveBeenCalledWith({
        data: {
          ...updateData,
        },
        where: {
          id: jadwalPraktek.id,
        },
      });
    });
  });

  describe('deleteJadwalPraktek', () => {
    it('should delete and return deleted jadwal praktek', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.delete.mockImplementationOnce((args) => {
        const index = jadwalPrakteks.findIndex(
          (jadwalPraktek) => jadwalPraktek.id === args.where.id,
        );

        if (index > -1) {
          const deletedJadwalPraktek = jadwalPrakteks[index];

          jadwalPrakteks.splice(index, 1);

          return deletedJadwalPraktek;
        }
      });

      // act
      const testResult = await service.deleteJadwalPraktek({
        where: {
          id: jadwalPraktek.id,
        },
      });

      // assert
      expect(testResult).toMatchObject(jadwalPraktek);
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalledWith({
        where: {
          id: jadwalPraktek.id,
        },
      });
    });

    it('should return null or undefined when no jadwal praktek found based on the given id', async () => {
      // arrange
      mockPrismaService.jadwalPraktek.delete.mockImplementationOnce((args) => {
        const index = jadwalPrakteks.findIndex(
          (jadwalPraktek) => jadwalPraktek.id === args.where.id,
        );

        if (index > -1) {
          const deletedJadwalPraktek = jadwalPrakteks[index];

          jadwalPrakteks.splice(index, 1);

          return deletedJadwalPraktek;
        }
      });

      // act
      const testResult = await service.deleteJadwalPraktek({
        where: {
          id: jadwalPraktek.id,
        },
      });

      // assert
      expect(testResult).toBeUndefined();
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalled();
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.jadwalPraktek.delete).toHaveBeenCalledWith({
        where: {
          id: jadwalPraktek.id,
        },
      });
    });
  });
});
