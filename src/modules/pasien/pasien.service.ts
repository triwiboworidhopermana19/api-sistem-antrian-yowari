import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, Pasien } from '@prisma/client';
import { prefixRandomString } from '../../common/functions';
import { PrismaService } from '../prisma';
import { IPasienService } from './interfaces';

@Injectable()
export class PasienService implements IPasienService {
  constructor(private readonly prismaService: PrismaService) {}

  async createPasien(args: Prisma.PasienCreateArgs): Promise<Pasien> {
    try {
      return await this.prismaService.pasien.create(args);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Pasien already exist');
        }
      }

      throw new InternalServerErrorException();
    }
  }

  async pasien(args: Prisma.PasienFindUniqueArgs): Promise<Pasien> {
    return await this.prismaService.pasien.findUnique(args);
  }

  async pasiens(args: Prisma.PasienFindManyArgs): Promise<Pasien[]> {
    return await this.prismaService.pasien.findMany(args);
  }

  async updatePasien(args: Prisma.PasienUpdateArgs): Promise<Pasien> {
    try {
      return await this.prismaService.pasien.update(args);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Pasien already exist');
        }
      }

      throw new InternalServerErrorException();
    }
  }

  async deletePasien(args: Prisma.PasienDeleteArgs): Promise<Pasien> {
    return await this.prismaService.pasien.delete(args);
  }

  async generateRegistrationNumber(): Promise<string> {
    const generatedRegistrationNumber = prefixRandomString('YWR', 6);

    const isRegistrationNumberAlreadyTaken =
      await this.prismaService.pasien.findUnique({
        where: {
          noRegistrasi: generatedRegistrationNumber,
        },
      });

    // If registration number is already taken
    // repeat this function (recursive) until registration number is not taken
    if (isRegistrationNumberAlreadyTaken) {
      return await this.generateRegistrationNumber();
    }

    return generatedRegistrationNumber;
  }
}
