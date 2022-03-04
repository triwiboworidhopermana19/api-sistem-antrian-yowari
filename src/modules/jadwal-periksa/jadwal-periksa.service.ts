import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, JadwalPeriksa } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IJadwalPeriksaService } from './interfaces';

@Injectable()
export class JadwalPeriksaService implements IJadwalPeriksaService {
  constructor(private readonly prismaService: PrismaService) {}

  async createJadwalPeriksa(
    args: Prisma.JadwalPeriksaCreateArgs,
  ): Promise<JadwalPeriksa> {
    try {
      return await this.prismaService.jadwalPeriksa.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async jadwalPeriksa(
    args: Prisma.JadwalPeriksaFindUniqueArgs,
  ): Promise<JadwalPeriksa> {
    return await this.prismaService.jadwalPeriksa.findUnique(args);
  }

  async jadwalPeriksas(
    args: Prisma.JadwalPeriksaFindManyArgs,
  ): Promise<JadwalPeriksa[]> {
    return await this.prismaService.jadwalPeriksa.findMany(args);
  }

  async updateJadwalPeriksa(
    args: Prisma.JadwalPeriksaUpdateArgs,
  ): Promise<JadwalPeriksa> {
    try {
      return await this.prismaService.jadwalPeriksa.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteJadwalPeriksa(
    args: Prisma.JadwalPeriksaDeleteArgs,
  ): Promise<JadwalPeriksa> {
    return await this.prismaService.jadwalPeriksa.delete(args);
  }
}
