import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Kampung } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IKampungService } from './interfaces';

@Injectable()
export class KampungService implements IKampungService {
  constructor(private readonly prismaService: PrismaService) {}

  async createKampung(args: Prisma.KampungCreateArgs): Promise<Kampung> {
    try {
      return await this.prismaService.kampung.create(args);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Kampung already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async kampung(args: Prisma.KampungFindUniqueArgs): Promise<Kampung> {
    return await this.prismaService.kampung.findUnique(args);
  }

  async kampungs(args: Prisma.KampungFindManyArgs): Promise<Kampung[]> {
    return await this.prismaService.kampung.findMany(args);
  }

  async updateKampung(args: Prisma.KampungUpdateArgs): Promise<Kampung> {
    try {
      return await this.prismaService.kampung.update(args);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Kampung already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deleteKampung(args: Prisma.KampungDeleteArgs): Promise<Kampung> {
    return await this.prismaService.kampung.delete(args);
  }
}
