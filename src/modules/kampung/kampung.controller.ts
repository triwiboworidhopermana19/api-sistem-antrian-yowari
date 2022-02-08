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
import { Kampung } from '@prisma/client';
import { CreateKampungDto, FindManyKampungDto, UpdateKampungDto } from './dto';
import { IKampungService } from './interfaces';
import { KampungService } from './kampung.service';
import { CheckKampungByIdPipe } from './pipe';

@Controller('kampung')
export class KampungController {
  constructor(
    @Inject(KampungService) private readonly kampungService: IKampungService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createKampung(
    @Body() createKampungDto: CreateKampungDto,
  ): Promise<Kampung> {
    return await this.kampungService.createKampung({
      data: {
        nama: createKampungDto.nama,
        rt: createKampungDto.rt,
        rw: createKampungDto.rw,
        distrik: {
          connect: {
            id: createKampungDto.distrikId,
          },
        },
      },
    });
  }

  @Get(':id')
  async kampung(
    @Param('id', ParseUUIDPipe, CheckKampungByIdPipe) id: string,
  ): Promise<Kampung> {
    return await this.kampungService.kampung({
      where: {
        id,
      },
    });
  }

  @Get()
  async kampungs(
    @Query() findManyKampungDto: FindManyKampungDto,
  ): Promise<Kampung[]> {
    return await this.kampungService.kampungs({
      skip: findManyKampungDto.skip,
      take: findManyKampungDto.take,
      orderBy: findManyKampungDto.order,
    });
  }

  @Patch(':id')
  async updateKampung(
    @Param('id', ParseUUIDPipe, CheckKampungByIdPipe) id: string,
    @Body() updateKampungDto: UpdateKampungDto,
  ): Promise<Kampung> {
    return await this.kampungService.updateKampung({
      data: {
        nama: updateKampungDto.nama,
        rt: updateKampungDto.rt,
        rw: updateKampungDto.rw,
        distrik: updateKampungDto.distrikId
          ? {
              connect: {
                id: updateKampungDto.distrikId,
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
  async deleteKampung(
    @Param('id', ParseUUIDPipe, CheckKampungByIdPipe) id: string,
  ): Promise<Kampung> {
    return await this.kampungService.deleteKampung({
      where: {
        id,
      },
    });
  }
}
