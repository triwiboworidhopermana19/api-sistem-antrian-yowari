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
import { Pasien } from '@prisma/client';
import { UserService } from '../user';
import { CreatePasienDto, FindManyPasienDto, UpdatePasienDto } from './dto';
import { PasienService } from './pasien.service';
import { CheckPasienByIdPipe } from './pipe';

@Controller('pasien')
export class PasienController {
  constructor(
    @Inject(PasienService) private readonly pasienService: PasienService,
    @Inject(UserService) private readonly userService: UserService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPasien(
    @Body() createPasienDto: CreatePasienDto,
  ): Promise<Pasien> {
    return await this.pasienService.createPasien({
      data: {
        ...createPasienDto,
        user: {
          create: {
            username: await this.pasienService.generateRegistrationNumber(),
            password: await this.userService.hashPassword({
              input: { plainTextPassword: createPasienDto.noTelp },
            }),
            role: {
              connectOrCreate: {
                create: {
                  namaRole: 'pasien',
                },
                where: {
                  namaRole: 'pasien',
                },
              },
            },
          },
        },
      },
    });
  }

  @Get(':id')
  async pasien(
    @Param('id', ParseUUIDPipe, CheckPasienByIdPipe) id: string,
  ): Promise<Pasien> {
    return await this.pasienService.pasien({
      where: {
        id,
      },
    });
  }

  @Get()
  async pasiens(
    @Query() findManyPasienDto: FindManyPasienDto,
  ): Promise<Pasien[]> {
    return await this.pasienService.pasiens({
      skip: findManyPasienDto.skip,
      take: findManyPasienDto.take,
      orderBy: findManyPasienDto.order,
    });
  }

  @Patch(':id')
  async updatePasien(
    @Param('id', ParseUUIDPipe, CheckPasienByIdPipe) id: string,
    @Body() updatePasienDto: UpdatePasienDto,
  ): Promise<Pasien> {
    return await this.pasienService.updatePasien({
      data: {
        ...updatePasienDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deletePasien(
    @Param('id', ParseUUIDPipe, CheckPasienByIdPipe) id: string,
  ): Promise<Pasien> {
    return await this.pasienService.deletePasien({
      where: {
        id,
      },
    });
  }
}
