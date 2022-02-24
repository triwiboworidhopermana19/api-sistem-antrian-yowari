import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Dokter } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { IDokterService } from './interfaces';

@Injectable()
export class DokterService implements IDokterService {
  constructor(private readonly prismaService: PrismaService) {}

  async createDokter(args: Prisma.DokterCreateArgs): Promise<Dokter> {
    try {
      return await this.prismaService.dokter.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Dokter already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async dokter(args: Prisma.DokterFindUniqueArgs): Promise<Dokter> {
    return await this.prismaService.dokter.findUnique(args);
  }

  async dokters(args: Prisma.DokterFindManyArgs): Promise<Dokter[]> {
    return await this.prismaService.dokter.findMany(args);
  }

  async updateDokter(args: Prisma.DokterUpdateArgs): Promise<Dokter> {
    try {
      return await this.prismaService.dokter.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Dokter already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deleteDokter(args: Prisma.DokterDeleteArgs): Promise<Dokter> {
    return await this.prismaService.dokter.delete(args);
  }
}
