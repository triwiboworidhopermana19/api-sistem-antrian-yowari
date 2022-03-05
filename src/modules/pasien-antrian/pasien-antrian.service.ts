import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, PasienAntrian } from '@prisma/client';
import { PrismaService } from '../prisma';
import { IPasienAntrianService, GenerateNomorUrutArgs } from './interfaces';

@Injectable()
export class PasienAntrianService implements IPasienAntrianService {
  constructor(private readonly prismaService: PrismaService) {}

  async createPasienAntrian(
    args: Prisma.PasienAntrianCreateArgs,
  ): Promise<PasienAntrian> {
    try {
      const isNomorUrutAlreadyTaken =
        await this.prismaService.pasienAntrian.findFirst({
          where: {
            hari: args.data.hari,
            AND: [
              {
                tgl: args.data.tgl,
                nomorUrut: args.data.nomorUrut,
              },
            ],
          },
        });

      if (isNomorUrutAlreadyTaken) {
        throw new UnprocessableEntityException('Nomor urut already taken');
      }

      return await this.prismaService.pasienAntrian.create(args);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException();
    }
  }

  async pasienAntrian(
    args: Prisma.PasienAntrianFindUniqueArgs,
  ): Promise<PasienAntrian> {
    return await this.prismaService.pasienAntrian.findUnique(args);
  }

  async pasienAntrians(
    args: Prisma.PasienAntrianFindManyArgs,
  ): Promise<PasienAntrian[]> {
    return await this.prismaService.pasienAntrian.findMany(args);
  }

  async updatePasienAntrian(
    args: Prisma.PasienAntrianUpdateArgs,
  ): Promise<PasienAntrian> {
    try {
      if (args.data.nomorUrut) {
        const pasienAntrian = await this.prismaService.pasienAntrian.findUnique(
          {
            where: {
              id: args.where.id,
            },
          },
        );

        if (!args.data.hari) {
          args.data.hari = pasienAntrian.hari;
        }

        if (!args.data.tgl) {
          args.data.tgl = pasienAntrian.tgl;
        }

        const isNomorUrutAlreadyTaken =
          await this.prismaService.pasienAntrian.findFirst({
            where: {
              NOT: {
                id: args.where.id,
              },
              AND: [
                {
                  hari: args.data.hari as string,
                  tgl: args.data.tgl as string,
                  nomorUrut: args.data.nomorUrut as number,
                },
              ],
            },
          });

        if (isNomorUrutAlreadyTaken) {
          throw new UnprocessableEntityException('Nomor urut already taken');
        }
      }

      return await this.prismaService.pasienAntrian.update(args);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException();
    }
  }

  async deletePasienAntrian(
    args: Prisma.PasienAntrianDeleteArgs,
  ): Promise<PasienAntrian> {
    return await this.prismaService.pasienAntrian.delete(args);
  }

  async generateNomorUrut(args: GenerateNomorUrutArgs): Promise<number[]> {
    return Promise.resolve(
      Array(args.input.maxQuota)
        .fill(1)
        .map((_, i) => i + 1),
    );
  }
}
