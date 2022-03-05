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
import { PasienAntrian } from '@prisma/client';
import { CheckJadwalPraktekByIdPipe } from '../jadwal-praktek/pipe';
import { KapasitasAntrianService } from '../kapasitas-antrian';
import { IKapasitasAntrianService } from '../kapasitas-antrian/interfaces';
import {
  CreatePasienAntrianDto,
  FindManyPasienAntrianDto,
  UpdatePasienAntrianDto,
} from './dto';
import { IPasienAntrianService } from './interfaces';
import { PasienAntrianService } from './pasien-antrian.service';
import { CheckPasienAntrianByIdPipe } from './pipe';

@Controller('pasien-antrian')
export class PasienAntrianController {
  constructor(
    @Inject(PasienAntrianService)
    private readonly pasienAntrianService: IPasienAntrianService,
    @Inject(KapasitasAntrianService)
    private readonly kapasitasAntrianService: IKapasitasAntrianService,
  ) {}

  @Post('generate-nomor-urut')
  @HttpCode(HttpStatus.OK)
  async generateNomorUrut(
    @Body('jadwalPraktekId', ParseUUIDPipe, CheckJadwalPraktekByIdPipe)
    jadwalPraktekId: string,
  ): Promise<number[]> {
    const kapasitasAntrian =
      await this.kapasitasAntrianService.kapasitasAntrian({
        where: {
          jadwalPraktekId,
        },
      });

    return await this.pasienAntrianService.generateNomorUrut({
      input: {
        maxQuota: kapasitasAntrian.kuota,
      },
    });
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPasienAntrian(
    @Body() createPasienAntrianDto: CreatePasienAntrianDto,
  ): Promise<PasienAntrian> {
    return await this.pasienAntrianService.createPasienAntrian({
      data: {
        nomorUrut: createPasienAntrianDto.nomorUrut,
        status: createPasienAntrianDto.status,
        hari: createPasienAntrianDto.hari,
        tgl: createPasienAntrianDto.tgl,
        pasienAnak: createPasienAntrianDto.pasienAnakId
          ? {
              connect: {
                id: createPasienAntrianDto.pasienAnakId,
              },
            }
          : undefined,
        pasien: createPasienAntrianDto.pasienId
          ? {
              connect: {
                id: createPasienAntrianDto.pasienId,
              },
            }
          : undefined,
        jadwalPraktek: {
          connect: {
            id: createPasienAntrianDto.jadwalPraktekId,
          },
        },
      },
    });
  }

  @Get(':id')
  async pasienAntrian(
    @Param('id', ParseUUIDPipe, CheckPasienAntrianByIdPipe) id: string,
  ): Promise<PasienAntrian> {
    return await this.pasienAntrianService.pasienAntrian({
      where: {
        id,
      },
    });
  }

  @Get()
  async pasienAntrians(
    @Query() findManyPasienAntrianDto: FindManyPasienAntrianDto,
  ): Promise<PasienAntrian[]> {
    return await this.pasienAntrianService.pasienAntrians({
      skip: findManyPasienAntrianDto.skip,
      take: findManyPasienAntrianDto.take,
      orderBy: findManyPasienAntrianDto.order,
    });
  }

  @Patch(':id')
  async updatePasienAntrian(
    @Param('id', ParseUUIDPipe, CheckPasienAntrianByIdPipe) id: string,
    @Body() updatePasienAntrianDto: UpdatePasienAntrianDto,
  ): Promise<PasienAntrian> {
    return await this.pasienAntrianService.updatePasienAntrian({
      data: {
        ...updatePasienAntrianDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deletePasienAntrian(
    @Param('id', ParseUUIDPipe, CheckPasienAntrianByIdPipe) id: string,
  ): Promise<PasienAntrian> {
    return await this.pasienAntrianService.deletePasienAntrian({
      where: {
        id,
      },
    });
  }
}
