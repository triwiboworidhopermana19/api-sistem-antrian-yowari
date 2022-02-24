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
import { Dokter } from '@prisma/client';
import { UserService } from '../user';
import { IUserService } from '../user/interfaces';
import { DokterService } from './dokter.service';
import { CreateDokterDto, FindManyDokterDto, UpdateDokterDto } from './dto';
import { IDokterService } from './interfaces';
import { CheckDokterByIdPipe } from './pipe/check-dokter-by-id.pipe';

@Controller('dokter')
export class DokterController {
  constructor(
    @Inject(DokterService) private readonly dokterService: IDokterService,
    @Inject(UserService) private readonly userService: IUserService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDokter(
    @Body() createDokterDto: CreateDokterDto,
  ): Promise<Dokter> {
    return await this.dokterService.createDokter({
      data: {
        user: {
          create: {
            username: createDokterDto.nip,
            password: await this.userService.hashPassword({
              input: {
                plainTextPassword: createDokterDto.password,
              },
            }),
            role: {
              connectOrCreate: {
                create: {
                  namaRole: 'dokter',
                },
                where: {
                  namaRole: 'dokter',
                },
              },
            },
          },
        },
        spesialis: {
          connect: {
            id: createDokterDto.spesialisId,
          },
        },
        poliklinik: {
          connect: {
            id: createDokterDto.poliklinikId,
          },
        },
        agama: createDokterDto.agama,
        asal: createDokterDto.asal,
        email: createDokterDto.email,
        golDarah: createDokterDto.golDarah,
        jenisKelamin: createDokterDto.jenisKelamin,
        namaLengkap: createDokterDto.namaLengkap,
        noTelp: createDokterDto.noTelp,
        pendidikan: createDokterDto.pendidikan,
        photo: createDokterDto.photo,
        suku: createDokterDto.suku,
        tempatLahir: createDokterDto.tempatLahir,
        tglLahir: createDokterDto.tglLahir,
      },
    });
  }

  @Get(':id')
  async dokter(
    @Param('id', ParseUUIDPipe, CheckDokterByIdPipe) id: string,
  ): Promise<Dokter> {
    return await this.dokterService.dokter({
      where: {
        id,
      },
    });
  }

  @Get()
  async dokters(
    @Query() findManyDokterDto: FindManyDokterDto,
  ): Promise<Dokter[]> {
    return await this.dokterService.dokters({
      skip: findManyDokterDto.skip,
      take: findManyDokterDto.take,
      orderBy: findManyDokterDto.order,
    });
  }

  @Patch(':id')
  async updateDokter(
    @Param('id', ParseUUIDPipe, CheckDokterByIdPipe) id: string,
    @Body() updateDokterDto: UpdateDokterDto,
  ): Promise<Dokter> {
    return await this.dokterService.updateDokter({
      data: {
        ...updateDokterDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteDokter(
    @Param('id', ParseUUIDPipe, CheckDokterByIdPipe) id: string,
  ): Promise<Dokter> {
    return await this.dokterService.deleteDokter({
      where: {
        id,
      },
    });
  }
}
