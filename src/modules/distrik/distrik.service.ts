import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Distrik } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { IDistrikService } from './interfaces';

@Injectable()
export class DistrikService implements IDistrikService {
  constructor(private readonly prismaService: PrismaService) {}

  async createDistrik(args: Prisma.DistrikCreateArgs): Promise<Distrik> {
    try {
      return await this.prismaService.distrik.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Distrik already exists');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async distrik(args: Prisma.DistrikFindUniqueArgs): Promise<Distrik> {
    return await this.prismaService.distrik.findUnique(args);
  }

  async distriks(args: Prisma.DistrikFindManyArgs): Promise<Distrik[]> {
    return await this.prismaService.distrik.findMany(args);
  }

  async updateDistrik(args: Prisma.DistrikUpdateArgs): Promise<Distrik> {
    try {
      return await this.prismaService.distrik.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Distrik already exists');
        }
      }

      throw new InternalServerErrorException();
    }
  }

  async deleteDistrik(args: Prisma.DistrikDeleteArgs): Promise<Distrik> {
    return await this.prismaService.distrik.delete(args);
  }
}
