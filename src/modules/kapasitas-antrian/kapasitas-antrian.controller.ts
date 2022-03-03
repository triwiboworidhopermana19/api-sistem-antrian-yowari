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
import {
  CreateKapasitasAntrianDto,
  FindManyKapasitasAntrianDto,
  UpdateKapasitasAntrianDto,
} from './dto';
import { IKapasitasAntrianService } from './interfaces';
import { KapasitasAntrianService } from './kapasitas-antrian.service';
import { CheckKapasitasAntrianByIdPipe } from './pipe';

@Controller('kapasitas-antrian')
export class KapasitasAntrianController {
  constructor(
    @Inject(KapasitasAntrianService)
    private readonly kapasitasAntrianService: IKapasitasAntrianService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createKapasitasAntrian(
    @Body() createKapasitasAntrianDto: CreateKapasitasAntrianDto,
  ) {
    return await this.kapasitasAntrianService.createKapasitasAntrian({
      data: {
        kuota: createKapasitasAntrianDto.kuota,
        jadwalPraktek: {
          connect: {
            id: createKapasitasAntrianDto.jadwalPraktekId,
          },
        },
      },
    });
  }

  @Get(':id')
  async kapasitasAntrian(
    @Param('id', ParseUUIDPipe, CheckKapasitasAntrianByIdPipe) id: string,
  ) {
    return await this.kapasitasAntrianService.kapasitasAntrian({
      where: {
        id,
      },
    });
  }

  @Get()
  async kapasitasAntrians(
    @Query() findManyKapasitasAntrianDto: FindManyKapasitasAntrianDto,
  ) {
    return await this.kapasitasAntrianService.kapasitasAntrians({
      skip: findManyKapasitasAntrianDto.skip,
      take: findManyKapasitasAntrianDto.take,
      orderBy: findManyKapasitasAntrianDto.order,
    });
  }

  @Patch(':id')
  async updateKapasitasAntrian(
    @Param('id', ParseUUIDPipe, CheckKapasitasAntrianByIdPipe) id: string,
    @Body() updateKapasitasAntrianDto: UpdateKapasitasAntrianDto,
  ) {
    return await this.kapasitasAntrianService.updateKapasitasAntrian({
      data: {
        ...updateKapasitasAntrianDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteKapasitasAntrian(
    @Param('id', ParseUUIDPipe, CheckKapasitasAntrianByIdPipe) id: string,
  ) {
    return await this.kapasitasAntrianService.deleteKapasitasAntrian({
      where: {
        id,
      },
    });
  }
}
