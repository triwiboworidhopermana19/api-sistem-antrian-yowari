import { PasienAntrian, Prisma } from '@prisma/client';

interface GenerateNomorUrutInput {
  maxQuota: number;
}

export interface GenerateNomorUrutArgs {
  input: GenerateNomorUrutInput;
}

export interface IPasienAntrianService {
  createPasienAntrian(
    args: Prisma.PasienAntrianCreateArgs,
  ): Promise<PasienAntrian>;
  pasienAntrian(
    args: Prisma.PasienAntrianFindUniqueArgs,
  ): Promise<PasienAntrian>;
  pasienAntrians(
    args: Prisma.PasienAntrianFindManyArgs,
  ): Promise<PasienAntrian[]>;
  updatePasienAntrian(
    args: Prisma.PasienAntrianUpdateArgs,
  ): Promise<PasienAntrian>;
  deletePasienAntrian(
    args: Prisma.PasienAntrianDeleteArgs,
  ): Promise<PasienAntrian>;
  generateNomorUrut(args: GenerateNomorUrutArgs): Promise<number[]>;
}
