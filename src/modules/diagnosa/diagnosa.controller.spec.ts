import { Test, TestingModule } from '@nestjs/testing';
import { DiagnosaService } from './diagnosa.service';
import { DiagnosaController } from './diagnosa.controller';
import { randomString } from '../../common/functions';

describe('DiagnosaController', () => {
  let controller: DiagnosaController;

  const mockDiagnosaService = {
      createDiagnosa: jest.fn(),
      diagnosa: jest.fn(),
      diagnosas: jest.fn(),
      updateDiagnosa: jest.fn(),
      deleteDiagnosa: jest.fn(),
    },
    id = randomString(36),
    hasilPeriksaId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: DiagnosaService,
          useValue: mockDiagnosaService,
        },
      ],
      controllers: [DiagnosaController],
    }).compile();

    controller = module.get<DiagnosaController>(DiagnosaController);
  });

  afterEach(() => {
    for (const key in mockDiagnosaService) {
      mockDiagnosaService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createDiagnosa', () => {
    it('should call createDiagnosa from DiagnosaService', async () => {
      // act
      await controller.createDiagnosa({
        nama: 'malaria',
        hasilPeriksaId,
      });

      // assert
      expect(mockDiagnosaService.createDiagnosa).toHaveBeenCalled();
      expect(mockDiagnosaService.createDiagnosa).toHaveBeenCalledTimes(1);
      expect(mockDiagnosaService.createDiagnosa).toHaveBeenCalledWith({
        data: {
          nama: 'malaria',
          hasilPeriksa: {
            connect: {
              id: hasilPeriksaId,
            },
          },
        },
      });
    });
  });

  describe('diagnosa', () => {
    it('should call diagnosa from DiagnosaService', async () => {
      // act
      await controller.diagnosa(id);

      // assert
      expect(mockDiagnosaService.diagnosa).toHaveBeenCalled();
      expect(mockDiagnosaService.diagnosa).toHaveBeenCalledTimes(1);
      expect(mockDiagnosaService.diagnosa).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('diagnosas', () => {
    it('should call diagnosas from DiagnosaService', async () => {
      // act
      await controller.diagnosas({
        skip: 0,
        take: 100,
        order: [
          {
            id: 'desc',
          },
        ],
      });

      // assert
      expect(mockDiagnosaService.diagnosas).toHaveBeenCalled();
      expect(mockDiagnosaService.diagnosas).toHaveBeenCalledTimes(1);
      expect(mockDiagnosaService.diagnosas).toHaveBeenCalledWith({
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

  describe('updateDiagnosa', () => {
    it('should call updateDiagnosa from DiagnosaService', async () => {
      // act
      await controller.updateDiagnosa(id, {
        nama: 'Demam Berdarah',
      });

      // assert
      expect(mockDiagnosaService.updateDiagnosa).toHaveBeenCalled();
      expect(mockDiagnosaService.updateDiagnosa).toHaveBeenCalledTimes(1);
      expect(mockDiagnosaService.updateDiagnosa).toHaveBeenCalledWith({
        data: {
          nama: 'Demam Berdarah',
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deleteDiagnosa', () => {
    it('should call deleteDiagnosa from DiagnosaService', async () => {
      // act
      await controller.deleteDiagnosa(id);

      // assert
      expect(mockDiagnosaService.deleteDiagnosa).toHaveBeenCalled();
      expect(mockDiagnosaService.deleteDiagnosa).toHaveBeenCalledTimes(1);
      expect(mockDiagnosaService.deleteDiagnosa).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
