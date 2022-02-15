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
import { PasienAnak } from '@prisma/client';
import { PasienAnakService } from '.';
import { UpdatePasienDto } from '../pasien/dto';
import { UserService } from '../user';
import { IUserService } from '../user/interfaces';
import { CreatePasienAnakDto, FindManyPasienAnakDto } from './dto';
import { IPasienAnakService } from './interfaces';
import { CheckPasienAnakByIdPipe } from './pipe';

@Controller('pasien-anak')
export class PasienAnakController {
  constructor(
    @Inject(PasienAnakService)
    private readonly pasienAnakService: IPasienAnakService,
    @Inject(UserService)
    private readonly userService: IUserService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPasienAnak(
    @Body() createPasienAnakDto: CreatePasienAnakDto,
  ): Promise<PasienAnak> {
    return await this.pasienAnakService.createPasienAnak({
      data: {
        ...createPasienAnakDto,
        user: {
          create: {
            username: await this.pasienAnakService.generateRegistrationNumber(),
            password: await this.userService.hashPassword({
              input: { plainTextPassword: createPasienAnakDto.noTelp },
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
  async pasienAnak(
    @Param('id', ParseUUIDPipe, CheckPasienAnakByIdPipe) id: string,
  ): Promise<PasienAnak> {
    return await this.pasienAnakService.pasienAnak({
      where: {
        id,
      },
    });
  }

  @Get()
  async pasienAnaks(
    @Query() findManyPasienAnakDto: FindManyPasienAnakDto,
  ): Promise<PasienAnak[]> {
    return await this.pasienAnakService.pasienAnaks({
      skip: findManyPasienAnakDto.skip,
      take: findManyPasienAnakDto.take,
      orderBy: findManyPasienAnakDto.order,
    });
  }

  @Patch(':id')
  async updatePasienAnak(
    @Param('id', ParseUUIDPipe, CheckPasienAnakByIdPipe) id: string,
    @Body() updatePasienAnakDto: UpdatePasienDto,
  ): Promise<PasienAnak> {
    return await this.pasienAnakService.updatePasienAnak({
      data: {
        ...updatePasienAnakDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deletePasienAnak(
    @Param('id', ParseUUIDPipe, CheckPasienAnakByIdPipe) id: string,
  ): Promise<PasienAnak> {
    return await this.pasienAnakService.deletePasienAnak({
      where: {
        id,
      },
    });
  }
}
