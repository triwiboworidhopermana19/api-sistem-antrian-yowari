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
import { Poliklinik } from '@prisma/client';
import { PoliklinikService } from './poliklinik.service';
import {
  CreatePoliklinikDto,
  FindManyPoliklinikDto,
  UpdatePoliklinikDto,
} from './dto';
import { IPoliklinikService } from './interfaces';
import { CheckPoliklinikByIdPipe } from './pipe';

@Controller('poliklinik')
export class PoliklinikController {
  constructor(
    @Inject(PoliklinikService)
    private readonly poliklinikService: IPoliklinikService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPoliklinik(
    @Body() createPoliklinikDto: CreatePoliklinikDto,
  ): Promise<Poliklinik> {
    return await this.poliklinikService.createPoliklinik({
      data: {
        ...createPoliklinikDto,
      },
    });
  }

  @Get(':id')
  async poliklinik(
    @Param('id', ParseUUIDPipe, CheckPoliklinikByIdPipe) id: string,
  ): Promise<Poliklinik> {
    return await this.poliklinikService.poliklinik({
      where: {
        id,
      },
    });
  }

  @Get()
  async polikliniks(
    @Query() findManyPoliklinikDto: FindManyPoliklinikDto,
  ): Promise<Poliklinik[]> {
    return await this.poliklinikService.polikliniks({
      skip: findManyPoliklinikDto.skip,
      take: findManyPoliklinikDto.take,
      orderBy: findManyPoliklinikDto.order,
    });
  }

  @Patch(':id')
  async updatePoliklinik(
    @Param('id', ParseUUIDPipe, CheckPoliklinikByIdPipe) id: string,
    @Body() updatePoliklinikDto: UpdatePoliklinikDto,
  ): Promise<Poliklinik> {
    return await this.poliklinikService.updatePoliklinik({
      data: {
        ...updatePoliklinikDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deletePoliklinik(
    @Param('id', ParseUUIDPipe, CheckPoliklinikByIdPipe) id: string,
  ): Promise<Poliklinik> {
    return await this.poliklinikService.deletePoliklinik({
      where: {
        id,
      },
    });
  }
}
