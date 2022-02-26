import { JadwalPraktek, Prisma } from '@prisma/client';

export interface IJadwalPraktekService {
  createJadwalPraktek(
    args: Prisma.JadwalPraktekCreateArgs,
  ): Promise<JadwalPraktek>;
  jadwalPraktek(
    args: Prisma.JadwalPraktekFindUniqueArgs,
  ): Promise<JadwalPraktek>;
  jadwalPrakteks(
    args: Prisma.JadwalPraktekFindManyArgs,
  ): Promise<JadwalPraktek[]>;
  updateJadwalPraktek(
    args: Prisma.JadwalPraktekUpdateArgs,
  ): Promise<JadwalPraktek>;
  deleteJadwalPraktek(
    args: Prisma.JadwalPraktekDeleteArgs,
  ): Promise<JadwalPraktek>;
}
