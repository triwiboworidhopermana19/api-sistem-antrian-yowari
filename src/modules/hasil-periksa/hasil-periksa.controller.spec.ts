import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { HasilPeriksaController } from './hasil-periksa.controller';
import { HasilPeriksaService } from './hasil-periksa.service';

describe('HasilPeriksaController', () => {
  let controller: HasilPeriksaController;

  const mockHasilPeriksaService = {
    createHasilPeriksa: jest.fn(),
    hasilPeriksa: jest.fn(),
    hasilPeriksas: jest.fn(),
    updateHasilPeriksa: jest.fn(),
    deleteHasilPeriksa: jest.fn(),
  };

  const pasienAntrianId = randomString(36);

  const id = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: HasilPeriksaService,
          useValue: mockHasilPeriksaService,
        },
      ],
      controllers: [HasilPeriksaController],
    }).compile();

    controller = module.get<HasilPeriksaController>(HasilPeriksaController);
  });

  afterEach(() => {
    for (const key in mockHasilPeriksaService) {
      mockHasilPeriksaService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createHasilPeriksa', () => {
    it('should call createHasilPeriksa from HasilPeriksaService', async () => {
      // act
      await controller.createHasilPeriksa({
        catatanDokter: 'Istirahat yang cukup',
        pasienAntrianId,
      });

      // assert
      expect(mockHasilPeriksaService.createHasilPeriksa).toHaveBeenCalled();
      expect(mockHasilPeriksaService.createHasilPeriksa).toHaveBeenCalledTimes(
        1,
      );
      expect(mockHasilPeriksaService.createHasilPeriksa).toHaveBeenCalledWith({
        data: {
          catatanDokter: 'Istirahat yang cukup',
          pasienAntrian: {
            connect: {
              id: pasienAntrianId,
            },
          },
        },
      });
    });
  });

  describe('hasilPeriksa', () => {
    it('should call hasilPeriksa from HasilPeriksaService', async () => {
      // act
      await controller.hasilPeriksa(id);

      // assert
      expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalled();
      expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledTimes(1);
      expect(mockHasilPeriksaService.hasilPeriksa).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('hasilPeriksas', () => {
    it('should call hasilPeriksas from HasilPeriksaService', async () => {
      // act
      await controller.hasilPeriksas({
        skip: 0,
        take: 100,
        order: [
          {
            id: 'desc',
          },
        ],
      });

      // assert
      expect(mockHasilPeriksaService.hasilPeriksas).toHaveBeenCalled();
      expect(mockHasilPeriksaService.hasilPeriksas).toHaveBeenCalledTimes(1);
      expect(mockHasilPeriksaService.hasilPeriksas).toHaveBeenCalledWith({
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

  describe('updateHasilPeriksa', () => {
    it('should call updateHasilPeriksa from HasilPeriksaService', async () => {
      // act
      await controller.updateHasilPeriksa(id, {
        catatanDokter: 'Minum air putih yang cukup',
      });

      // assert
      expect(mockHasilPeriksaService.updateHasilPeriksa).toHaveBeenCalled();
      expect(mockHasilPeriksaService.updateHasilPeriksa).toHaveBeenCalledTimes(
        1,
      );
      expect(mockHasilPeriksaService.updateHasilPeriksa).toHaveBeenCalledWith({
        data: {
          catatanDokter: 'Minum air putih yang cukup',
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deleteHasilPeriksa', () => {
    it('should call deleteHasilPeriksa from HasilPeriksaService', async () => {
      // act
      await controller.deleteHasilPeriksa(id);

      // assert
      expect(mockHasilPeriksaService.deleteHasilPeriksa).toHaveBeenCalled();
      expect(mockHasilPeriksaService.deleteHasilPeriksa).toHaveBeenCalledTimes(
        1,
      );
      expect(mockHasilPeriksaService.deleteHasilPeriksa).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
