import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, JadwalPraktek } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IJadwalPraktekService } from './interfaces';

@Injectable()
export class JadwalPraktekService implements IJadwalPraktekService {
  constructor(private readonly prismaService: PrismaService) {}
  async createJadwalPraktek(
    args: Prisma.JadwalPraktekCreateArgs,
  ): Promise<JadwalPraktek> {
    try {
      return await this.prismaService.jadwalPraktek.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async jadwalPraktek(
    args: Prisma.JadwalPraktekFindUniqueArgs,
  ): Promise<JadwalPraktek> {
    return await this.prismaService.jadwalPraktek.findUnique(args);
  }

  async jadwalPrakteks(
    args: Prisma.JadwalPraktekFindManyArgs,
  ): Promise<JadwalPraktek[]> {
    return await this.prismaService.jadwalPraktek.findMany(args);
  }

  async updateJadwalPraktek(
    args: Prisma.JadwalPraktekUpdateArgs,
  ): Promise<JadwalPraktek> {
    try {
      return await this.prismaService.jadwalPraktek.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteJadwalPraktek(
    args: Prisma.JadwalPraktekDeleteArgs,
  ): Promise<JadwalPraktek> {
    return await this.prismaService.jadwalPraktek.delete(args);
  }
}
