import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, ResepObat } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IResepObatService } from './interfaces';

@Injectable()
export class ResepObatService implements IResepObatService {
  constructor(private readonly prismaService: PrismaService) {}

  async createResepObat(args: Prisma.ResepObatCreateArgs): Promise<ResepObat> {
    try {
      return await this.prismaService.resepObat.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async resepObat(args: Prisma.ResepObatFindUniqueArgs): Promise<ResepObat> {
    return await this.prismaService.resepObat.findUnique(args);
  }

  async resepObats(args: Prisma.ResepObatFindManyArgs): Promise<ResepObat[]> {
    return await this.prismaService.resepObat.findMany(args);
  }

  async updateResepObat(args: Prisma.ResepObatUpdateArgs): Promise<ResepObat> {
    try {
      return await this.prismaService.resepObat.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteResepObat(args: Prisma.ResepObatDeleteArgs): Promise<ResepObat> {
    return await this.prismaService.resepObat.delete(args);
  }
}
