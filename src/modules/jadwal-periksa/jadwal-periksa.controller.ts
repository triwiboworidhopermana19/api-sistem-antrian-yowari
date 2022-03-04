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
import { JadwalPeriksa } from '@prisma/client';
import {
  CreateJadwalPeriksaDto,
  FindManyJadwalPeriksaDto,
  UpdateJadwalPeriksaDto,
} from './dto';
import { IJadwalPeriksaService } from './interfaces';
import { JadwalPeriksaService } from './jadwal-periksa.service';
import { CheckJadwalPeriksaByIdPipe } from './pipe';

@Controller('jadwal-periksa')
export class JadwalPeriksaController {
  constructor(
    @Inject(JadwalPeriksaService)
    private readonly jadwalPeriksaService: IJadwalPeriksaService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createJadwalPeriksa(
    @Body() createJadwalPeriksaDto: CreateJadwalPeriksaDto,
  ): Promise<JadwalPeriksa> {
    return await this.jadwalPeriksaService.createJadwalPeriksa({
      data: {
        ...createJadwalPeriksaDto,
      },
    });
  }

  @Get(':id')
  async jadwalPeriksa(
    @Param('id', ParseUUIDPipe, CheckJadwalPeriksaByIdPipe) id: string,
  ): Promise<JadwalPeriksa> {
    return await this.jadwalPeriksaService.jadwalPeriksa({
      where: {
        id,
      },
    });
  }

  @Get()
  async jadwalPeriksas(
    @Query() findManyJadwalPeriksaDto: FindManyJadwalPeriksaDto,
  ): Promise<JadwalPeriksa[]> {
    return await this.jadwalPeriksaService.jadwalPeriksas({
      skip: findManyJadwalPeriksaDto.skip,
      take: findManyJadwalPeriksaDto.take,
      orderBy: findManyJadwalPeriksaDto.order,
    });
  }

  @Patch(':id')
  async updateJadwalPeriksa(
    @Param('id', ParseUUIDPipe, CheckJadwalPeriksaByIdPipe) id: string,
    @Body() updateJadwalPeriksaDto: UpdateJadwalPeriksaDto,
  ): Promise<JadwalPeriksa> {
    return await this.jadwalPeriksaService.updateJadwalPeriksa({
      data: {
        ...updateJadwalPeriksaDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteJadwalPeriksa(
    @Param('id', ParseUUIDPipe, CheckJadwalPeriksaByIdPipe) id: string,
  ): Promise<JadwalPeriksa> {
    return await this.jadwalPeriksaService.deleteJadwalPeriksa({
      where: {
        id,
      },
    });
  }
}
