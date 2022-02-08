import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { KampungService } from '.';
import { KampungController } from './kampung.controller';

describe('KampungController', () => {
  let controller: KampungController;

  const mockKampungService = {
    createKampung: jest.fn(),
    kampung: jest.fn(),
    kampungs: jest.fn(),
    updateKampung: jest.fn(),
    deleteKampung: jest.fn(),
  };

  const distrikId = randomString(36);

  const randomId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: KampungService,
          useValue: mockKampungService,
        },
      ],
      controllers: [KampungController],
    }).compile();

    controller = module.get<KampungController>(KampungController);
  });

  afterEach(() => {
    for (const key in mockKampungService) {
      mockKampungService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(true).toBeDefined();
  });

  describe('createKampung', () => {
    it('should call createKampung from KampungService', async () => {
      // act
      await controller.createKampung({
        nama: 'yahim',
        rt: '003',
        rw: '002',
        distrikId,
      });

      // assert
      expect(mockKampungService.createKampung).toHaveBeenCalled();
      expect(mockKampungService.createKampung).toHaveBeenCalledTimes(1);
      expect(mockKampungService.createKampung).toHaveBeenCalledWith({
        data: {
          nama: 'yahim',
          rt: '003',
          rw: '002',
          distrik: {
            connect: {
              id: distrikId,
            },
          },
        },
      });
    });
  });

  describe('kampung', () => {
    it('should call kampung from KampungService', async () => {
      // act
      await controller.kampung(randomId);

      // assert
      expect(mockKampungService.kampung).toHaveBeenCalled();
      expect(mockKampungService.kampung).toHaveBeenCalledTimes(1);
      expect(mockKampungService.kampung).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('kampungs', () => {
    it('should call kampungs from KampungService', async () => {
      // act
      await controller.kampungs({
        skip: 0,
        take: 100,
        order: [
          {
            nama: 'desc',
          },
        ],
      });

      // assert
      expect(mockKampungService.kampungs).toHaveBeenCalled();
      expect(mockKampungService.kampungs).toHaveBeenCalledTimes(1);
      expect(mockKampungService.kampungs).toHaveBeenCalledWith({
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

  describe('updateKampung', () => {
    it('should call updateKampung from KampungService', async () => {
      // act
      await controller.updateKampung(randomId, {
        nama: 'sereh',
      });

      // assert
      expect(mockKampungService.updateKampung).toHaveBeenCalled();
      expect(mockKampungService.updateKampung).toHaveBeenCalledTimes(1);
      expect(mockKampungService.updateKampung).toHaveBeenCalledWith({
        data: {
          nama: 'sereh',
        },
        where: {
          id: randomId,
        },
      });
    });
  });

  describe('deleteKampung', () => {
    it('should call deleteKampung from KampungService', async () => {
      // act
      await controller.deleteKampung(randomId);

      // assert
      expect(mockKampungService.deleteKampung).toHaveBeenCalled();
      expect(mockKampungService.deleteKampung).toHaveBeenCalledTimes(1);
      expect(mockKampungService.deleteKampung).toHaveBeenCalledWith({
        where: {
          id: randomId,
        },
      });
    });
  });
});
