import { Prisma, Role } from '@prisma/client';

export interface IRoleService {
  createRole(args: Prisma.RoleCreateArgs): Promise<Role>;
  role(args: Prisma.RoleFindUniqueArgs): Promise<Role | undefined>;
  roles(args: Prisma.RoleFindManyArgs): Promise<Array<Role>>;
  updateRole(args: Prisma.RoleUpdateArgs): Promise<Role>;
  deleteRole(args: Prisma.RoleDeleteArgs): Promise<Role>;
}
