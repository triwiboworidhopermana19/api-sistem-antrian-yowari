import { PasienAnak, Prisma } from '@prisma/client';

export interface IPasienAnakService {
  createPasienAnak(args: Prisma.PasienAnakCreateArgs): Promise<PasienAnak>;
  pasienAnak(args: Prisma.PasienAnakFindUniqueArgs): Promise<PasienAnak>;
  pasienAnaks(args: Prisma.PasienAnakFindManyArgs): Promise<PasienAnak[]>;
  updatePasienAnak(args: Prisma.PasienAnakUpdateArgs): Promise<PasienAnak>;
  deletePasienAnak(args: Prisma.PasienAnakDeleteArgs): Promise<PasienAnak>;
  generateRegistrationNumber(): Promise<string>;
}
