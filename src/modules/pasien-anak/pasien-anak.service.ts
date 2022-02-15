import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, PasienAnak } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { prefixRandomString } from '../../common/functions';
import { PrismaService } from '../prisma';
import { IPasienAnakService } from './interfaces';

@Injectable()
export class PasienAnakService implements IPasienAnakService {
  constructor(private readonly prismaService: PrismaService) {}

  async createPasienAnak(
    args: Prisma.PasienAnakCreateArgs,
  ): Promise<PasienAnak> {
    try {
      return await this.prismaService.pasienAnak.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Pasien anak already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async pasienAnak(args: Prisma.PasienAnakFindUniqueArgs): Promise<PasienAnak> {
    return await this.prismaService.pasienAnak.findUnique(args);
  }

  async pasienAnaks(
    args: Prisma.PasienAnakFindManyArgs,
  ): Promise<PasienAnak[]> {
    return await this.prismaService.pasienAnak.findMany(args);
  }

  async updatePasienAnak(
    args: Prisma.PasienAnakUpdateArgs,
  ): Promise<PasienAnak> {
    try {
      return await this.prismaService.pasienAnak.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Pasien anak already exist');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deletePasienAnak(
    args: Prisma.PasienAnakDeleteArgs,
  ): Promise<PasienAnak> {
    return await this.prismaService.pasienAnak.delete(args);
  }

  async generateRegistrationNumber(): Promise<string> {
    const generatedRegistrationNumber = prefixRandomString('YWR', 6);

    const isRegistrationNumberAlreadyTaken =
      await this.prismaService.pasienAnak.findUnique({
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
