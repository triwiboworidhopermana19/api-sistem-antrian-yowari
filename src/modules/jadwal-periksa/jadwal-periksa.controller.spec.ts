import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { JadwalPeriksaController } from './jadwal-periksa.controller';
import { JadwalPeriksaService } from './jadwal-periksa.service';

describe('JadwalPeriksaController', () => {
  let controller: JadwalPeriksaController;

  const mockJadwalPeriksaService = {
    createJadwalPeriksa: jest.fn(),
    jadwalPeriksa: jest.fn(),
    jadwalPeriksas: jest.fn(),
    updateJadwalPeriksa: jest.fn(),
    deleteJadwalPeriksa: jest.fn(),
  };

  const fakeId = randomString(36);

  const fakeTgl = new Date(Date.now());

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: JadwalPeriksaService,
          useValue: mockJadwalPeriksaService,
        },
      ],
      controllers: [JadwalPeriksaController],
    }).compile();

    controller = module.get<JadwalPeriksaController>(JadwalPeriksaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createJadwalPeriksa', () => {
    it('should call createJadwalPeriksa from JadwalPeriksaService', async () => {
      // act
      await controller.createJadwalPeriksa({
        hari: 'senin',
        tgl: fakeTgl,
      });

      // assert
      expect(mockJadwalPeriksaService.createJadwalPeriksa).toHaveBeenCalled();
      expect(
        mockJadwalPeriksaService.createJadwalPeriksa,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPeriksaService.createJadwalPeriksa).toHaveBeenCalledWith(
        {
          data: {
            hari: 'senin',
            tgl: fakeTgl,
          },
        },
      );
    });
  });

  describe('jadwalPeriksa', () => {
    it('should call jadwalPeriksa from JadwalPeriksaService', async () => {
      // act
      await controller.jadwalPeriksa(fakeId);

      // assert
      expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalled();
      expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledTimes(1);
      expect(mockJadwalPeriksaService.jadwalPeriksa).toHaveBeenCalledWith({
        where: {
          id: fakeId,
        },
      });
    });
  });

  describe('jadwalPeriksas', () => {
    it('should call jadwalPeriksas from JadwalPeriksaService', async () => {
      // act
      await controller.jadwalPeriksas({
        skip: 0,
        take: 100,
        order: [
          {
            id: 'desc',
          },
        ],
      });

      // assert
      expect(mockJadwalPeriksaService.jadwalPeriksas).toHaveBeenCalled();
      expect(mockJadwalPeriksaService.jadwalPeriksas).toHaveBeenCalledTimes(1);
      expect(mockJadwalPeriksaService.jadwalPeriksas).toHaveBeenCalledWith({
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

  describe('updateJadwalPeriksa', () => {
    it('should call updateJadwalPeriksa from JadwalPeriksaService', async () => {
      // act
      await controller.updateJadwalPeriksa(fakeId, {
        hari: 'kamis',
      });

      // assert
      expect(mockJadwalPeriksaService.updateJadwalPeriksa).toHaveBeenCalled();
      expect(
        mockJadwalPeriksaService.updateJadwalPeriksa,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPeriksaService.updateJadwalPeriksa).toHaveBeenCalledWith(
        {
          data: {
            hari: 'kamis',
          },
          where: {
            id: fakeId,
          },
        },
      );
    });
  });

  describe('deleteJadwalPeriksa', () => {
    it('should call deleteJadwalPeriksa from JadwalPeriksaService', async () => {
      // act
      await controller.deleteJadwalPeriksa(fakeId);

      // assert
      expect(mockJadwalPeriksaService.deleteJadwalPeriksa).toHaveBeenCalled();
      expect(
        mockJadwalPeriksaService.deleteJadwalPeriksa,
      ).toHaveBeenCalledTimes(1);
      expect(mockJadwalPeriksaService.deleteJadwalPeriksa).toHaveBeenCalledWith(
        {
          where: {
            id: fakeId,
          },
        },
      );
    });
  });
});
