import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { DistrikController } from './distrik.controller';
import { DistrikService } from './distrik.service';

describe('DistrikController', () => {
  let controller: DistrikController;

  const mockDistrikService = {
    createDistrik: jest.fn(),
    distrik: jest.fn(),
    distriks: jest.fn(),
    updateDistrik: jest.fn(),
    deleteDistrik: jest.fn(),
  };

  const randomId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DistrikController],
      providers: [
        {
          provide: DistrikService,
          useValue: mockDistrikService,
        },
      ],
    }).compile();

    controller = module.get<DistrikController>(DistrikController);
  });

  afterEach(async () => {
    for (const key in mockDistrikService) {
      mockDistrikService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createDistrik', () => {
    it('should call createDistrik from DistrikService', async () => {
      // act
      await controller.createDistrik({
        nama: 'demta',
      });

      // assert
      expect(mockDistrikService.createDistrik).toHaveBeenCalled();
      expect(mockDistrikService.createDistrik).toHaveBeenCalledTimes(1);
      expect(mockDistrikService.createDistrik).toHaveBeenCalledWith({
        data: {
          nama: 'demta',
        },
      });
    });
  });

  describe('distrik', () => {
    it('should call distrik from DistrikService', async () => {
      // act
      await controller.distrik(randomId);

      // assert
      expect(mockDistrikService.distrik).toHaveBeenCalled();
      expect(mockDistrikService.distrik).toHaveBeenCalledTimes(1);
      expect(mockDistrikService.distrik).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('distriks', () => {
    it('should call distriks from DistrikService', async () => {
      // act
      await controller.distriks({
        skip: 0,
        take: 100,
        order: [
          {
            nama: 'desc',
          },
        ],
      });

      // assert
      expect(mockDistrikService.distriks).toHaveBeenCalled();
      expect(mockDistrikService.distriks).toHaveBeenCalledTimes(1);
      expect(mockDistrikService.distriks).toHaveBeenCalledWith({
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

  describe('updateDistrik', () => {
    it('should call updateDistrik from DistrikService', async () => {
      // act
      await controller.updateDistrik(randomId, {
        nama: 'yokari',
      });

      // assert
      expect(mockDistrikService.updateDistrik).toHaveBeenCalled();
      expect(mockDistrikService.updateDistrik).toHaveBeenCalledTimes(1);
      expect(mockDistrikService.updateDistrik).toHaveBeenCalledWith({
        data: {
          nama: 'yokari',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deleteDistrik', () => {
    it('should call deleteDistrik from DistrikService', async () => {
      // act
      await controller.deleteDistrik(randomId);

      // assert
      expect(mockDistrikService.deleteDistrik).toHaveBeenCalled();
      expect(mockDistrikService.deleteDistrik).toHaveBeenCalledTimes(1);
      expect(mockDistrikService.deleteDistrik).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });
});
