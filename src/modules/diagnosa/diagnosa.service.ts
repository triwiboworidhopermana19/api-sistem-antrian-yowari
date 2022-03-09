import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma, Diagnosa } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IDiagnosaService } from './interfaces';

@Injectable()
export class DiagnosaService implements IDiagnosaService {
  constructor(private readonly prismaService: PrismaService) {}

  async createDiagnosa(args: Prisma.DiagnosaCreateArgs): Promise<Diagnosa> {
    try {
      return await this.prismaService.diagnosa.create(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async diagnosa(args: Prisma.DiagnosaFindUniqueArgs): Promise<Diagnosa> {
    return await this.prismaService.diagnosa.findUnique(args);
  }

  async diagnosas(args: Prisma.DiagnosaFindManyArgs): Promise<Diagnosa[]> {
    return await this.prismaService.diagnosa.findMany(args);
  }

  async updateDiagnosa(args: Prisma.DiagnosaUpdateArgs): Promise<Diagnosa> {
    try {
      return await this.prismaService.diagnosa.update(args);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteDiagnosa(args: Prisma.DiagnosaDeleteArgs): Promise<Diagnosa> {
    return await this.prismaService.diagnosa.delete(args);
  }
}
