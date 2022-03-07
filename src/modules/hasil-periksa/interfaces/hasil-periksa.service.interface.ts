import { HasilPeriksa, Prisma } from '@prisma/client';

export interface IHasilPeriksaService {
  createHasilPeriksa(
    args: Prisma.HasilPeriksaCreateArgs,
  ): Promise<HasilPeriksa>;
  hasilPeriksa(args: Prisma.HasilPeriksaFindUniqueArgs): Promise<HasilPeriksa>;
  hasilPeriksas(args: Prisma.HasilPeriksaFindManyArgs): Promise<HasilPeriksa[]>;
  updateHasilPeriksa(
    args: Prisma.HasilPeriksaUpdateArgs,
  ): Promise<HasilPeriksa>;
  deleteHasilPeriksa(
    args: Prisma.HasilPeriksaDeleteArgs,
  ): Promise<HasilPeriksa>;
}
