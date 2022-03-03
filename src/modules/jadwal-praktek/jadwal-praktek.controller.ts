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
import { JadwalPraktek } from '@prisma/client';
import {
  CreateJadwalPraktekDto,
  FindManyJadwalPraktekDto,
  UpdateJadwalPraktekDto,
} from './dto';
import { IJadwalPraktekService } from './interfaces';
import { JadwalPraktekService } from './jadwal-praktek.service';
import { CheckJadwalPraktekByIdPipe } from './pipe';

@Controller('jadwal-praktek')
export class JadwalPraktekController {
  constructor(
    @Inject(JadwalPraktekService)
    private readonly jadwalPraktekService: IJadwalPraktekService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createJadwalPraktek(
    @Body() createJadwalPraktekDto: CreateJadwalPraktekDto,
  ): Promise<JadwalPraktek> {
    return await this.jadwalPraktekService.createJadwalPraktek({
      data: {
        jamMulai: createJadwalPraktekDto.jamMulai,
        jamSelesai: createJadwalPraktekDto.jamSelesai,
        hari: createJadwalPraktekDto.hari,
        dokter: {
          connect: {
            id: createJadwalPraktekDto.dokterId,
          },
        },
        kapasitasAntrian: {
          create: {
            kuota: createJadwalPraktekDto.kuota,
          },
        },
      },
    });
  }

  @Get(':id')
  async jadwalPraktek(
    @Param('id', ParseUUIDPipe, CheckJadwalPraktekByIdPipe) id: string,
  ): Promise<JadwalPraktek> {
    return await this.jadwalPraktekService.jadwalPraktek({
      where: {
        id,
      },
    });
  }

  @Get()
  async jadwalPrakteks(
    @Query() findManyJadwalPraktekDto: FindManyJadwalPraktekDto,
  ): Promise<JadwalPraktek[]> {
    return await this.jadwalPraktekService.jadwalPrakteks({
      skip: findManyJadwalPraktekDto.skip,
      take: findManyJadwalPraktekDto.take,
      orderBy: findManyJadwalPraktekDto.order,
    });
  }

  @Patch(':id')
  async updateJadwalPraktek(
    @Param('id', ParseUUIDPipe, CheckJadwalPraktekByIdPipe) id: string,
    @Body() updateJadwalPraktekDto: UpdateJadwalPraktekDto,
  ): Promise<JadwalPraktek> {
    return await this.jadwalPraktekService.updateJadwalPraktek({
      data: {
        jamMulai: updateJadwalPraktekDto.jamMulai,
        jamSelesai: updateJadwalPraktekDto.jamSelesai,
        hari: updateJadwalPraktekDto.hari,
        dokterId: updateJadwalPraktekDto.dokterId,
        kapasitasAntrian: updateJadwalPraktekDto.kuota
          ? {
              update: {
                data: {
                  kuota: updateJadwalPraktekDto.kuota,
                },
                where: {
                  jadwalPraktekId: id,
                },
              },
            }
          : undefined,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteJadwalPraktek(
    @Param('id', ParseUUIDPipe, CheckJadwalPraktekByIdPipe) id: string,
  ): Promise<JadwalPraktek> {
    return await this.jadwalPraktekService.deleteJadwalPraktek({
      where: {
        id,
      },
    });
  }
}
