import { Prisma, Spesialis } from '@prisma/client';

export interface ISpesialisService {
  createSpecialist(args: Prisma.SpesialisCreateArgs): Promise<Spesialis>;
  specialist(args: Prisma.SpesialisFindUniqueArgs): Promise<Spesialis>;
  specialists(args: Prisma.SpesialisFindManyArgs): Promise<Spesialis[]>;
  updateSpecialist(args: Prisma.SpesialisUpdateArgs): Promise<Spesialis>;
  deleteSpecialist(args: Prisma.SpesialisDeleteArgs): Promise<Spesialis>;
}
