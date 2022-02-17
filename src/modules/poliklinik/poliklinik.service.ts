import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Poliklinik } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { IPoliklinikService } from './interfaces';

@Injectable()
export class PoliklinikService implements IPoliklinikService {
  constructor(private readonly prismaService: PrismaService) {}

  async createPoliklinik(
    args: Prisma.PoliklinikCreateArgs,
  ): Promise<Poliklinik> {
    try {
      return await this.prismaService.poliklinik.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Poliklinik already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async poliklinik(args: Prisma.PoliklinikFindUniqueArgs): Promise<Poliklinik> {
    return await this.prismaService.poliklinik.findUnique(args);
  }

  async polikliniks(
    args: Prisma.PoliklinikFindManyArgs,
  ): Promise<Poliklinik[]> {
    return await this.prismaService.poliklinik.findMany(args);
  }

  async updatePoliklinik(
    args: Prisma.PoliklinikUpdateArgs,
  ): Promise<Poliklinik> {
    try {
      return await this.prismaService.poliklinik.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Poliklinik already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deletePoliklinik(
    args: Prisma.PoliklinikDeleteArgs,
  ): Promise<Poliklinik> {
    return await this.prismaService.poliklinik.delete(args);
  }
}
