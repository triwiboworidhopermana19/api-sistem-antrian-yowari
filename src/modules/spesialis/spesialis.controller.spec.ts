import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { SpesialisController } from './spesialis.controller';
import { SpesialisService } from './spesialis.service';

describe('SpesialisController', () => {
  let controller: SpesialisController;

  const id = randomString(36);

  const mockSpesialisService = {
    createSpecialist: jest.fn(),
    specialist: jest.fn(),
    specialists: jest.fn(),
    updateSpecialist: jest.fn(),
    deleteSpecialist: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpesialisController],
      providers: [
        {
          provide: SpesialisService,
          useValue: mockSpesialisService,
        },
      ],
    }).compile();

    controller = module.get<SpesialisController>(SpesialisController);
  });

  afterEach(() => {
    for (const key in mockSpesialisService) {
      mockSpesialisService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createSpecialist', () => {
    it('should call createSpecialist from SpesialisService', async () => {
      // act
      await controller.createSpecialist({
        nama: 'saraf',
        kode: '001',
      });

      // assert
      expect(mockSpesialisService.createSpecialist).toHaveBeenCalled();
      expect(mockSpesialisService.createSpecialist).toHaveBeenCalledTimes(1);
      expect(mockSpesialisService.createSpecialist).toHaveBeenCalledWith({
        data: {
          nama: 'saraf',
          kode: '001',
        },
      });
    });
  });

  describe('specialist', () => {
    it('should call specialist from SpesialisService', async () => {
      // act
      await controller.specialist(id);

      // assert
      expect(mockSpesialisService.specialist).toHaveBeenCalled();
      expect(mockSpesialisService.specialist).toHaveBeenCalledTimes(1);
      expect(mockSpesialisService.specialist).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('specialists', () => {
    it('should call specialists from SpesialisService', async () => {
      // act
      await controller.specialists({
        skip: 0,
        take: 100,
        order: [
          {
            kode: 'asc',
          },
        ],
      });

      // assert
      expect(mockSpesialisService.specialists).toHaveBeenCalled();
      expect(mockSpesialisService.specialists).toHaveBeenCalledTimes(1);
      expect(mockSpesialisService.specialists).toHaveBeenCalledWith({
        skip: 0,
        take: 100,
        orderBy: [
          {
            kode: 'asc',
          },
        ],
      });
    });
  });

  describe('updateSpecialist', () => {
    it('should call updateSpecialist from SpesialisService', async () => {
      // act
      await controller.updateSpecialist(id, {
        nama: 'anak',
      });

      // assert
      expect(mockSpesialisService.updateSpecialist).toHaveBeenCalled();
      expect(mockSpesialisService.updateSpecialist).toHaveBeenCalledTimes(1);
      expect(mockSpesialisService.updateSpecialist).toHaveBeenCalledWith({
        data: {
          nama: 'anak',
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deleteSpecialist', () => {
    it('should call deleteSpecialist from SpesialisService', async () => {
      // act
      await controller.deleteSpecialist(id);

      // assert
      expect(mockSpesialisService.deleteSpecialist).toHaveBeenCalled();
      expect(mockSpesialisService.deleteSpecialist).toHaveBeenCalledTimes(1);
      expect(mockSpesialisService.deleteSpecialist).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
