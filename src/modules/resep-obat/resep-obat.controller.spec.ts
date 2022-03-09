import { Test, TestingModule } from '@nestjs/testing';
import { randomString } from '../../common/functions';
import { ResepObatController } from './resep-obat.controller';
import { ResepObatService } from './resep-obat.service';

describe('ResepObatController', () => {
  let controller: ResepObatController;

  const mockResepObatService = {
      createResepObat: jest.fn(),
      resepObat: jest.fn(),
      resepObats: jest.fn(),
      updateResepObat: jest.fn(),
      deleteResepObat: jest.fn(),
    },
    id = randomString(36),
    hasilPeriksaId = randomString(36);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: ResepObatService,
          useValue: mockResepObatService,
        },
      ],
      controllers: [ResepObatController],
    }).compile();

    controller = module.get<ResepObatController>(ResepObatController);
  });

  afterEach(() => {
    for (const key in mockResepObatService) {
      mockResepObatService[key].mockClear();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createResepObat', () => {
    it('should call createResepObat from ResepObatService', async () => {
      // act
      await controller.createResepObat({
        nama: 'example',
        anjuran: 3,
        pemakaian: '2x sebelum makan dan 1x sesudah makan',
        hasilPeriksaId,
      });

      // assert
      expect(mockResepObatService.createResepObat).toHaveBeenCalled();
      expect(mockResepObatService.createResepObat).toHaveBeenCalledTimes(1);
      expect(mockResepObatService.createResepObat).toHaveBeenCalledWith({
        data: {
          nama: 'example',
          anjuran: 3,
          pemakaian: '2x sebelum makan dan 1x sesudah makan',
          hasilPeriksa: {
            connect: {
              id: hasilPeriksaId,
            },
          },
        },
      });
    });
  });

  describe('resepObat', () => {
    it('should call resepObat from ResepObatService', async () => {
      // act
      await controller.resepObat(id);

      // assert
      expect(mockResepObatService.resepObat).toHaveBeenCalled();
      expect(mockResepObatService.resepObat).toHaveBeenCalledTimes(1);
      expect(mockResepObatService.resepObat).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });

  describe('resepObats', () => {
    it('should call resepObats from ResepObatService', async () => {
      // act
      await controller.resepObats({
        skip: 0,
        take: 100,
        order: [
          {
            id: 'desc',
          },
        ],
      });

      // assert
      expect(mockResepObatService.resepObats).toHaveBeenCalled();
      expect(mockResepObatService.resepObats).toHaveBeenCalledTimes(1);
      expect(mockResepObatService.resepObats).toHaveBeenCalledWith({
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

  describe('updateResepObat', () => {
    it('should call updateResepObat from ResepObatService', async () => {
      // act
      await controller.updateResepObat(id, {
        anjuran: 2,
      });

      // assert
      expect(mockResepObatService.updateResepObat).toHaveBeenCalled();
      expect(mockResepObatService.updateResepObat).toHaveBeenCalledTimes(1);
      expect(mockResepObatService.updateResepObat).toHaveBeenCalledWith({
        data: {
          anjuran: 2,
        },
        where: {
          id,
        },
      });
    });
  });

  describe('deleteResepObat', () => {
    it('should call deleteResepObat from ResepObatService', async () => {
      // act
      await controller.deleteResepObat(id);

      // assert
      expect(mockResepObatService.deleteResepObat).toHaveBeenCalled();
      expect(mockResepObatService.deleteResepObat).toHaveBeenCalledTimes(1);
      expect(mockResepObatService.deleteResepObat).toHaveBeenCalledWith({
        where: {
          id,
        },
      });
    });
  });
});
