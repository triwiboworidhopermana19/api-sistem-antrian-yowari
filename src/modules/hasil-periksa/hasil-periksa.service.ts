import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, HasilPeriksa } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IHasilPeriksaService } from './interfaces';

@Injectable()
export class HasilPeriksaService implements IHasilPeriksaService {
  constructor(private readonly prismaService: PrismaService) {}

  async createHasilPeriksa(
    args: Prisma.HasilPeriksaCreateArgs,
  ): Promise<HasilPeriksa> {
    try {
      return await this.prismaService.hasilPeriksa.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async hasilPeriksa(
    args: Prisma.HasilPeriksaFindUniqueArgs,
  ): Promise<HasilPeriksa> {
    return await this.prismaService.hasilPeriksa.findUnique(args);
  }

  async hasilPeriksas(
    args: Prisma.HasilPeriksaFindManyArgs,
  ): Promise<HasilPeriksa[]> {
    return await this.prismaService.hasilPeriksa.findMany(args);
  }

  async updateHasilPeriksa(
    args: Prisma.HasilPeriksaUpdateArgs,
  ): Promise<HasilPeriksa> {
    try {
      return await this.prismaService.hasilPeriksa.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteHasilPeriksa(
    args: Prisma.HasilPeriksaDeleteArgs,
  ): Promise<HasilPeriksa> {
    return await this.prismaService.hasilPeriksa.delete(args);
  }
}
