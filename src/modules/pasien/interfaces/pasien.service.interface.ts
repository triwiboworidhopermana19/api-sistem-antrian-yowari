import { Pasien, Prisma } from '@prisma/client';

export interface IPasienService {
  createPasien(args: Prisma.PasienCreateArgs): Promise<Pasien>;
  pasien(args: Prisma.PasienFindUniqueArgs): Promise<Pasien>;
  pasiens(args: Prisma.PasienFindManyArgs): Promise<Pasien[]>;
  updatePasien(args: Prisma.PasienUpdateArgs): Promise<Pasien>;
  deletePasien(args: Prisma.PasienDeleteArgs): Promise<Pasien>;
  generateRegistrationNumber(): Promise<string>;
}
