import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ResepObat } from '@prisma/client';
import {
  CreateResepObatDto,
  FindManyResepObatDto,
  UpdateResepObatDto,
} from './dto';
import { IResepObatService } from './interfaces';
import { CheckResepObatByIdPipe } from './pipe';
import { ResepObatService } from './resep-obat.service';

@Controller('resep-obat')
export class ResepObatController {
  constructor(
    @Inject(ResepObatService)
    private readonly resepObatService: IResepObatService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createResepObat(
    @Body() createResepObatDto: CreateResepObatDto,
  ): Promise<ResepObat> {
    return await this.resepObatService.createResepObat({
      data: {
        nama: createResepObatDto.nama,
        anjuran: createResepObatDto.anjuran,
        pemakaian: createResepObatDto.pemakaian,
        hasilPeriksa: {
          connect: {
            id: createResepObatDto.hasilPeriksaId,
          },
        },
      },
    });
  }

  @Get(':id')
  async resepObat(
    @Param('id', ParseUUIDPipe, CheckResepObatByIdPipe) id: string,
  ): Promise<ResepObat> {
    return await this.resepObatService.resepObat({
      where: {
        id,
      },
    });
  }

  @Get()
  async resepObats(
    @Query() findManyResepObatDto: FindManyResepObatDto,
  ): Promise<ResepObat[]> {
    return await this.resepObatService.resepObats({
      skip: findManyResepObatDto.skip,
      take: findManyResepObatDto.take,
      orderBy: findManyResepObatDto.order,
    });
  }

  @Patch(':id')
  async updateResepObat(
    @Param('id', ParseUUIDPipe, CheckResepObatByIdPipe) id: string,
    @Body() updateResepObatDto: UpdateResepObatDto,
  ): Promise<ResepObat> {
    return await this.resepObatService.updateResepObat({
      data: {
        ...updateResepObatDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteResepObat(
    @Param('id', ParseUUIDPipe, CheckResepObatByIdPipe) id: string,
  ): Promise<ResepObat> {
    return await this.resepObatService.deleteResepObat({
      where: {
        id,
      },
    });
  }
}
