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
import { HasilPeriksa } from '@prisma/client';
import {
  CreateHasilPeriksaDto,
  UpdateHasilPeriksaDto,
  FindManyHasilPeriksaDto,
} from './dto';
import { HasilPeriksaService } from './hasil-periksa.service';
import { IHasilPeriksaService } from './interfaces';
import { CheckHasilPeriksaByIdPipe } from './pipe';

@Controller('hasil-periksa')
export class HasilPeriksaController {
  constructor(
    @Inject(HasilPeriksaService)
    private readonly hasilPeriksaService: IHasilPeriksaService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createHasilPeriksa(
    @Body() createHasilPeriksaDto: CreateHasilPeriksaDto,
  ): Promise<HasilPeriksa> {
    return await this.hasilPeriksaService.createHasilPeriksa({
      data: {
        catatanDokter: createHasilPeriksaDto.catatanDokter,
        pasienAntrian: {
          connect: {
            id: createHasilPeriksaDto.pasienAntrianId,
          },
        },
      },
    });
  }

  @Get(':id')
  async hasilPeriksa(
    @Param('id', ParseUUIDPipe, CheckHasilPeriksaByIdPipe) id: string,
  ): Promise<HasilPeriksa> {
    return await this.hasilPeriksaService.hasilPeriksa({
      where: {
        id,
      },
    });
  }

  @Get()
  async hasilPeriksas(
    @Query() findManyHasilPeriksaDto: FindManyHasilPeriksaDto,
  ): Promise<HasilPeriksa[]> {
    return await this.hasilPeriksaService.hasilPeriksas({
      skip: findManyHasilPeriksaDto.skip,
      take: findManyHasilPeriksaDto.take,
      orderBy: findManyHasilPeriksaDto.order,
    });
  }

  @Patch(':id')
  async updateHasilPeriksa(
    @Param('id', ParseUUIDPipe, CheckHasilPeriksaByIdPipe) id: string,
    @Body() updateHasilPeriksaDto: UpdateHasilPeriksaDto,
  ): Promise<HasilPeriksa> {
    return await this.hasilPeriksaService.updateHasilPeriksa({
      data: {
        ...updateHasilPeriksaDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteHasilPeriksa(
    @Param('id', ParseUUIDPipe, CheckHasilPeriksaByIdPipe) id: string,
  ): Promise<HasilPeriksa> {
    return await this.hasilPeriksaService.deleteHasilPeriksa({
      where: {
        id,
      },
    });
  }
}
