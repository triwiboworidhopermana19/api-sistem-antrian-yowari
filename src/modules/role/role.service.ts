import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Role, Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { IRoleService } from './interfaces';

@Injectable()
export class RoleService implements IRoleService {
  constructor(private readonly prismaService: PrismaService) {}

  async createRole(args: Prisma.RoleCreateArgs): Promise<Role> {
    try {
      return await this.prismaService.role.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Role already exists');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async role(args: Prisma.RoleFindUniqueArgs): Promise<Role> {
    return await this.prismaService.role.findUnique(args);
  }

  async roles(args: Prisma.RoleFindManyArgs): Promise<Role[]> {
    return await this.prismaService.role.findMany(args);
  }

  async updateRole(args: Prisma.RoleUpdateArgs): Promise<Role> {
    try {
      return await this.prismaService.role.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('Role already exists');
        }
      }
      throw new InternalServerErrorException();
    }
  }

  async deleteRole(args: Prisma.RoleDeleteArgs): Promise<Role> {
    return await this.prismaService.role.delete(args);
  }
}
