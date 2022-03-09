import { Diagnosa, Prisma } from '@prisma/client';

export interface IDiagnosaService {
  createDiagnosa(args: Prisma.DiagnosaCreateArgs): Promise<Diagnosa>;
  diagnosa(args: Prisma.DiagnosaFindUniqueArgs): Promise<Diagnosa>;
  diagnosas(args: Prisma.DiagnosaFindManyArgs): Promise<Diagnosa[]>;
  updateDiagnosa(args: Prisma.DiagnosaUpdateArgs): Promise<Diagnosa>;
  deleteDiagnosa(args: Prisma.DiagnosaDeleteArgs): Promise<Diagnosa>;
}
