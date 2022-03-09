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
import { Diagnosa } from '@prisma/client';
import { DiagnosaService } from './diagnosa.service';
import {
  CreateDiagnosaDto,
  FindManyDiagnosaDto,
  UpdateDiagnosaDto,
} from './dto';
import { IDiagnosaService } from './interfaces';
import { CheckDiagnosaByIdPipe } from './pipe';

@Controller('diagnosa')
export class DiagnosaController {
  constructor(
    @Inject(DiagnosaService) private readonly diagnosaService: IDiagnosaService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDiagnosa(
    @Body() createDiagnosaDto: CreateDiagnosaDto,
  ): Promise<Diagnosa> {
    return await this.diagnosaService.createDiagnosa({
      data: {
        nama: createDiagnosaDto.nama,
        hasilPeriksa: {
          connect: {
            id: createDiagnosaDto.hasilPeriksaId,
          },
        },
      },
    });
  }

  @Get(':id')
  async diagnosa(
    @Param('id', ParseUUIDPipe, CheckDiagnosaByIdPipe) id: string,
  ): Promise<Diagnosa> {
    return await this.diagnosaService.diagnosa({
      where: {
        id,
      },
    });
  }

  @Get()
  async diagnosas(
    @Query() findManyDiagnosaDto: FindManyDiagnosaDto,
  ): Promise<Diagnosa[]> {
    return await this.diagnosaService.diagnosas({
      skip: findManyDiagnosaDto.skip,
      take: findManyDiagnosaDto.take,
      orderBy: findManyDiagnosaDto.order,
    });
  }

  @Patch(':id')
  async updateDiagnosa(
    @Param('id', ParseUUIDPipe, CheckDiagnosaByIdPipe) id: string,
    @Body() updateDiagnosaDto: UpdateDiagnosaDto,
  ): Promise<Diagnosa> {
    return await this.diagnosaService.updateDiagnosa({
      data: {
        ...updateDiagnosaDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteDiagnosa(
    @Param('id', ParseUUIDPipe, CheckDiagnosaByIdPipe) id: string,
  ): Promise<Diagnosa> {
    return await this.diagnosaService.deleteDiagnosa({
      where: {
        id,
      },
    });
  }
}
