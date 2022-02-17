import { Poliklinik, Prisma } from '@prisma/client';

export interface IPoliklinikService {
  createPoliklinik(args: Prisma.PoliklinikCreateArgs): Promise<Poliklinik>;
  poliklinik(args: Prisma.PoliklinikFindUniqueArgs): Promise<Poliklinik>;
  polikliniks(args: Prisma.PoliklinikFindManyArgs): Promise<Poliklinik[]>;
  updatePoliklinik(args: Prisma.PoliklinikUpdateArgs): Promise<Poliklinik>;
  deletePoliklinik(args: Prisma.PoliklinikDeleteArgs): Promise<Poliklinik>;
}
