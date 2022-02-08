import { Distrik, Prisma } from '@prisma/client';

export interface IDistrikService {
  createDistrik(args: Prisma.DistrikCreateArgs): Promise<Distrik>;
  distrik(args: Prisma.DistrikFindUniqueArgs): Promise<Distrik>;
  distriks(args: Prisma.DistrikFindManyArgs): Promise<Distrik[]>;
  updateDistrik(args: Prisma.DistrikUpdateArgs): Promise<Distrik>;
  deleteDistrik(args: Prisma.DistrikDeleteArgs): Promise<Distrik>;
}
