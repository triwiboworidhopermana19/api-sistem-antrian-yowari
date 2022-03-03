import { KapasitasAntrian, Prisma } from '@prisma/client';

export interface IKapasitasAntrianService {
  createKapasitasAntrian(
    args: Prisma.KapasitasAntrianCreateArgs,
  ): Promise<KapasitasAntrian>;
  kapasitasAntrian(
    args: Prisma.KapasitasAntrianFindUniqueArgs,
  ): Promise<KapasitasAntrian>;
  kapasitasAntrians(
    args: Prisma.KapasitasAntrianFindManyArgs,
  ): Promise<KapasitasAntrian[]>;
  updateKapasitasAntrian(
    args: Prisma.KapasitasAntrianUpdateArgs,
  ): Promise<KapasitasAntrian>;
  deleteKapasitasAntrian(
    args: Prisma.KapasitasAntrianDeleteArgs,
  ): Promise<KapasitasAntrian>;
}
