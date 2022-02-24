import { Dokter, Prisma } from '@prisma/client';

export interface IDokterService {
  createDokter(args: Prisma.DokterCreateArgs): Promise<Dokter>;
  dokter(args: Prisma.DokterFindUniqueArgs): Promise<Dokter>;
  dokters(args: Prisma.DokterFindManyArgs): Promise<Dokter[]>;
  updateDokter(args: Prisma.DokterUpdateArgs): Promise<Dokter>;
  deleteDokter(args: Prisma.DokterDeleteArgs): Promise<Dokter>;
}
