import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { KapasitasAntrianController } from './kapasitas-antrian.controller';
import { KapasitasAntrianService } from './kapasitas-antrian.service';

describe('KapasitasAntrianController', () => {
  let controller: KapasitasAntrianController;

  const mockKapasitasAntrianService = {
    createKapasitasAntrian: jest.fn(),
    kapasitasAntrian: jest.fn(),
    kapasitasAntrians: jest.fn(),
    updateKapasitasAntrian: jest.fn(),
    deleteKapasitasAntrian: jest.fn(),
  };

  const jadwalPraktekId = randomString(36);

  const id = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: KapasitasAntrianService,
          useValue: mockKapasitasAntrianService,
        },
      ],
      controllers: [KapasitasAntrianController],
    }).compile();

    controller = module.get<KapasitasAntrianController>(
      KapasitasAntrianController,
    );
  });

  afterEach(() => {
    for (const key in mockKapasitasAntrianService) {
      mockKapasitasAntrianService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createKapasitasAntrian', () => {
    it('should call createKapasitasAntrian from KapasitasAntrianService', async () => {
      // act
      await controller.createKapasitasAntrian({
        kuota: 40,
        jadwalPraktekId,
      });

      // assert
      expect(
        mockKapasitasAntrianService.createKapasitasAntrian,
      ).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.createKapasitasAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockKapasitasAntrianService.createKapasitasAntrian,
      ).toHaveBeenCalledWith({
        data: {
          kuota: 40,
          jadwalPraktek: {
            connect: {
              id: jadwalPraktekId,
            },
          },
        },
      });
    });
  });

  describe('kapasitasAntrian', () => {
    it('should call kapasitasAntrian from KapasitasAntrianService', async () => {
      // act
      await controller.kapasitasAntrian(id);

      // assert
      expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.kapasitasAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(mockKapasitasAntrianService.kapasitasAntrian).toHaveBeenCalledWith(
        {
          where: {
            id,
          },
        },
      );
    });
  });

  describe('kapasitasAntrians', () => {
    it('should call kapasitasAntrians from KapasitasAntrianService', async () => {
      // act
      await controller.kapasitasAntrians({
        skip: 0,
        take: 100,
      });

      // assert
      expect(mockKapasitasAntrianService.kapasitasAntrians).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.kapasitasAntrians,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockKapasitasAntrianService.kapasitasAntrians,
      ).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
      });
    });
  });

  describe('updateKapasitasAntrian', () => {
    it('should call updateKapasitasAntrian from KapasitasAntrianService', async () => {
      // act
      await controller.updateKapasitasAntrian(id, {
        kuota: 35,
      });

      // assert
      expect(
        mockKapasitasAntrianService.updateKapasitasAntrian,
      ).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.updateKapasitasAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockKapasitasAntrianService.updateKapasitasAntrian,
      ).toHaveBeenCalledWith({
        data: {
          kuota: 35,
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deleteKapasitasAntrian', () => {
    it('should call deleteKapasitasAntrian from KapasitasAntrianService', async () => {
      // act
      await controller.deleteKapasitasAntrian(id);

      // assert
      expect(
        mockKapasitasAntrianService.deleteKapasitasAntrian,
      ).toHaveBeenCalled();
      expect(
        mockKapasitasAntrianService.deleteKapasitasAntrian,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockKapasitasAntrianService.deleteKapasitasAntrian,
      ).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
