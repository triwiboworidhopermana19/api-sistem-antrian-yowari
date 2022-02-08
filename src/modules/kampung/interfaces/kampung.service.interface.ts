import { Kampung, Prisma } from '@prisma/client';

export interface IKampungService {
  createKampung(args: Prisma.KampungCreateArgs): Promise<Kampung>;
  kampung(args: Prisma.KampungFindUniqueArgs): Promise<Kampung>;
  kampungs(args: Prisma.KampungFindManyArgs): Promise<Kampung[]>;
  updateKampung(args: Prisma.KampungUpdateArgs): Promise<Kampung>;
  deleteKampung(args: Prisma.KampungDeleteArgs): Promise<Kampung>;
}
