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
import { Distrik } from '@prisma/client';
import { DistrikService } from './distrik.service';
import { CreateDistrikDto, FindManyDistrikDto, UpdateDistrikDto } from './dto';
import { IDistrikService } from './interfaces';
import { CheckDistrikByIdPipe } from './pipe';

@Controller('distrik')
export class DistrikController {
  constructor(
    @Inject(DistrikService) private readonly distrikService: IDistrikService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDistrik(
    @Body() createDistrikDto: CreateDistrikDto,
  ): Promise<Distrik> {
    return await this.distrikService.createDistrik({
      data: {
        nama: createDistrikDto.nama,
      },
    });
  }

  @Get(':id')
  async distrik(
    @Param('id', ParseUUIDPipe, CheckDistrikByIdPipe) id: string,
  ): Promise<Distrik> {
    return await this.distrikService.distrik({
      where: {
        id,
      },
    });
  }

  @Get()
  async distriks(
    @Query() findManyDistrikDto: FindManyDistrikDto,
  ): Promise<Distrik[]> {
    return await this.distrikService.distriks({
      skip: findManyDistrikDto.skip,
      take: findManyDistrikDto.take,
      orderBy: findManyDistrikDto.order,
    });
  }

  @Patch(':id')
  async updateDistrik(
    @Param('id', ParseUUIDPipe, CheckDistrikByIdPipe) id: string,
    @Body() updateDistrikDto: UpdateDistrikDto,
  ) {
    return await this.distrikService.updateDistrik({
      data: {
        nama: updateDistrikDto.nama,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteDistrik(
    @Param('id', ParseUUIDPipe, CheckDistrikByIdPipe) id: string,
  ): Promise<Distrik> {
    return await this.distrikService.deleteDistrik({
      where: {
        id,
      },
    });
  }
}
