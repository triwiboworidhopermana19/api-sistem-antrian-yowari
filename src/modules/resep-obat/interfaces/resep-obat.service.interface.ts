import { Prisma, ResepObat } from '@prisma/client';

export interface IResepObatService {
  createResepObat(args: Prisma.ResepObatCreateArgs): Promise<ResepObat>;
  resepObat(args: Prisma.ResepObatFindUniqueArgs): Promise<ResepObat>;
  resepObats(args: Prisma.ResepObatFindManyArgs): Promise<ResepObat[]>;
  updateResepObat(args: Prisma.ResepObatUpdateArgs): Promise<ResepObat>;
  deleteResepObat(args: Prisma.ResepObatDeleteArgs): Promise<ResepObat>;
}
