import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Spesialis } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { ISpesialisService } from './interfaces';

@Injectable()
export class SpesialisService implements ISpesialisService {
  constructor(private readonly prismaService: PrismaService) {}

  async createSpecialist(args: Prisma.SpesialisCreateArgs): Promise<Spesialis> {
    try {
      return await this.prismaService.spesialis.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Spesialis already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async specialist(args: Prisma.SpesialisFindUniqueArgs): Promise<Spesialis> {
    return await this.prismaService.spesialis.findUnique(args);
  }

  async specialists(args: Prisma.SpesialisFindManyArgs): Promise<Spesialis[]> {
    return await this.prismaService.spesialis.findMany(args);
  }

  async updateSpecialist(args: Prisma.SpesialisUpdateArgs): Promise<Spesialis> {
    try {
      return await this.prismaService.spesialis.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Spesialis already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deleteSpecialist(args: Prisma.SpesialisDeleteArgs): Promise<Spesialis> {
    return await this.prismaService.spesialis.delete(args);
  }
}
