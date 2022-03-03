import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, KapasitasAntrian } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IKapasitasAntrianService } from './interfaces';

@Injectable()
export class KapasitasAntrianService implements IKapasitasAntrianService {
  constructor(private readonly prismaService: PrismaService) {}

  async createKapasitasAntrian(
    args: Prisma.KapasitasAntrianCreateArgs,
  ): Promise<KapasitasAntrian> {
    try {
      return await this.prismaService.kapasitasAntrian.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async kapasitasAntrian(
    args: Prisma.KapasitasAntrianFindUniqueArgs,
  ): Promise<KapasitasAntrian> {
    return await this.prismaService.kapasitasAntrian.findUnique(args);
  }

  async kapasitasAntrians(
    args: Prisma.KapasitasAntrianFindManyArgs,
  ): Promise<KapasitasAntrian[]> {
    return await this.prismaService.kapasitasAntrian.findMany(args);
  }

  async updateKapasitasAntrian(
    args: Prisma.KapasitasAntrianUpdateArgs,
  ): Promise<KapasitasAntrian> {
    try {
      return await this.prismaService.kapasitasAntrian.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteKapasitasAntrian(
    args: Prisma.KapasitasAntrianDeleteArgs,
  ): Promise<KapasitasAntrian> {
    return await this.prismaService.kapasitasAntrian.delete(args);
  }
}
