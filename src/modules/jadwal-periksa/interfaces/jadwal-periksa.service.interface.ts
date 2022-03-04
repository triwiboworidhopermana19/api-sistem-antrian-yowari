import { JadwalPeriksa, Prisma } from '@prisma/client';

export interface IJadwalPeriksaService {
  createJadwalPeriksa(
    args: Prisma.JadwalPeriksaCreateArgs,
  ): Promise<JadwalPeriksa>;
  jadwalPeriksa(
    args: Prisma.JadwalPeriksaFindUniqueArgs,
  ): Promise<JadwalPeriksa>;
  jadwalPeriksas(
    args: Prisma.JadwalPeriksaFindManyArgs,
  ): Promise<JadwalPeriksa[]>;
  updateJadwalPeriksa(
    args: Prisma.JadwalPeriksaUpdateArgs,
  ): Promise<JadwalPeriksa>;
  deleteJadwalPeriksa(
    args: Prisma.JadwalPeriksaDeleteArgs,
  ): Promise<JadwalPeriksa>;
}
