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
import { Spesialis } from '@prisma/client';
import { SpesialisService } from '.';
import {
  CreateSpesialisDto,
  FindManySpesialisDto,
  UpdateSpesialisDto,
} from './dto';
import { ISpesialisService } from './interfaces';
import { CheckSpesialisByIdPipe } from './pipe';

@Controller('spesialis')
export class SpesialisController {
  constructor(
    @Inject(SpesialisService)
    private readonly spesialisService: ISpesialisService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createSpecialist(
    @Body() createSpesialisDto: CreateSpesialisDto,
  ): Promise<Spesialis> {
    return await this.spesialisService.createSpecialist({
      data: {
        ...createSpesialisDto,
      },
    });
  }

  @Get(':id')
  async specialist(
    @Param('id', ParseUUIDPipe, CheckSpesialisByIdPipe) id: string,
  ): Promise<Spesialis> {
    return await this.spesialisService.specialist({
      where: {
        id,
      },
    });
  }

  @Get()
  async specialists(
    @Query() findManySpesialisDto: FindManySpesialisDto,
  ): Promise<Spesialis[]> {
    return await this.spesialisService.specialists({
      skip: findManySpesialisDto.skip,
      take: findManySpesialisDto.take,
      orderBy: findManySpesialisDto.order,
    });
  }

  @Patch(':id')
  async updateSpecialist(
    @Param('id', ParseUUIDPipe, CheckSpesialisByIdPipe) id: string,
    @Body() updateSpesialisDto: UpdateSpesialisDto,
  ): Promise<Spesialis> {
    return await this.spesialisService.updateSpecialist({
      data: {
        ...updateSpesialisDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteSpecialist(
    @Param('id', ParseUUIDPipe, CheckSpesialisByIdPipe) id: string,
  ): Promise<Spesialis> {
    return await this.spesialisService.deleteSpecialist({
      where: {
        id,
      },
    });
  }
}
