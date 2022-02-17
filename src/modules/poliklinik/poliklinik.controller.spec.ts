import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { PoliklinikService } from './poliklinik.service';
import { PoliklinikController } from './poliklinik.controller';

describe('PoliklinikController', () => {
  let controller: PoliklinikController;

  const mockPoliklinikService = {
    createPoliklinik: jest.fn(),
    poliklinik: jest.fn(),
    polikliniks: jest.fn(),
    updatePoliklinik: jest.fn(),
    deletePoliklinik: jest.fn(),
  };

  const id = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PoliklinikController],
      providers: [
        {
          provide: PoliklinikService,
          useValue: mockPoliklinikService,
        },
      ],
    }).compile();

    controller = module.get<PoliklinikController>(PoliklinikController);
  });

  afterEach(() => {
    for (const key in mockPoliklinikService) {
      mockPoliklinikService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPoliklinik', () => {
    it('should call createPoliklinik from PoliklinikService', async () => {
      // act
      await controller.createPoliklinik({
        nama: 'anak',
      });

      // assert
      expect(mockPoliklinikService.createPoliklinik).toHaveBeenCalled();
      expect(mockPoliklinikService.createPoliklinik).toHaveBeenCalledTimes(1);
      expect(mockPoliklinikService.createPoliklinik).toHaveBeenCalledWith({
        data: {
          nama: 'anak',
        },
      });
    });
  });

  describe('poliklinik', () => {
    it('should call poliklinik from PoliklinikService', async () => {
      // act
      await controller.poliklinik(id);

      // assert
      expect(mockPoliklinikService.poliklinik).toHaveBeenCalled();
      expect(mockPoliklinikService.poliklinik).toHaveBeenCalledTimes(1);
      expect(mockPoliklinikService.poliklinik).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('polikliniks', () => {
    it('should call polikliniks from PoliklinikService', async () => {
      // act
      await controller.polikliniks({
        skip: 0,
        take: 100,
        order: [
          {
            nama: 'desc',
          },
        ],
      });

      // assert
      expect(mockPoliklinikService.polikliniks).toHaveBeenCalled();
      expect(mockPoliklinikService.polikliniks).toHaveBeenCalledTimes(1);
      expect(mockPoliklinikService.polikliniks).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            nama: 'desc',
          },
        ],
      });
    });
  });

  describe('updatePoliklinik', () => {
    it('should call updatePoliklinik from PoliklinikService', async () => {
      // act
      await controller.updatePoliklinik(id, {
        nama: 'kebidanan',
      });

      // assert
      expect(mockPoliklinikService.updatePoliklinik).toHaveBeenCalled();
      expect(mockPoliklinikService.updatePoliklinik).toHaveBeenCalledTimes(1);
      expect(mockPoliklinikService.updatePoliklinik).toHaveBeenCalledWith({
        data: {
          nama: 'kebidanan',
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deletePoliklinik', () => {
    it('should call deletePoliklinik from PoliklinikService', async () => {
      // act
      await controller.deletePoliklinik(id);

      // assert
      expect(mockPoliklinikService.deletePoliklinik).toHaveBeenCalled();
      expect(mockPoliklinikService.deletePoliklinik).toHaveBeenCalledTimes(1);
      expect(mockPoliklinikService.deletePoliklinik).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
