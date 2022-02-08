import {
  Injectable,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { PrismaService } from '../prisma';
import { ComparePasswordArgs, IUserService } from './interfaces';
import { genSalt, hash, compare } from 'bcrypt';
import { HashPasswordArgs } from './interfaces/user-service.interface';

@Injectable()
export class UserService implements IUserService {
  constructor(private readonly prismaService: PrismaService) {}

  async createUser(args: Prisma.UserCreateArgs): Promise<User> {
    args.data.password = await this.hashPassword({
      input: {
        plainTextPassword: args.data.password,
      },
    });

    try {
      return await this.prismaService.user.create(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('User already exists');
        }
      }

      throw new InternalServerErrorException();
    }
  }

  async user(args: Prisma.UserFindUniqueArgs): Promise<User> {
    return await this.prismaService.user.findUnique(args);
  }

  async users(args: Prisma.UserFindManyArgs): Promise<User[]> {
    return await this.prismaService.user.findMany(args);
  }

  async updateUser(args: Prisma.UserUpdateArgs): Promise<User> {
    if (args.data.password) {
      const password = args.data.password as string;

      if (!this.isPasswordAlreadyHashed(password)) {
        args.data.password = await this.hashPassword({
          input: {
            plainTextPassword: password,
          },
        });
      }
    }

    try {
      return await this.prismaService.user.update(args);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new UnprocessableEntityException('User already exists');
        }
      }

      throw new InternalServerErrorException();
    }
  }

  async deleteUser(args: Prisma.UserDeleteArgs): Promise<User> {
    return await this.prismaService.user.delete(args);
  }

  async hashPassword(args: HashPasswordArgs): Promise<string> {
    const { plainTextPassword } = args.input;
    const salt = await genSalt(10);
    return await hash(plainTextPassword, salt);
  }

  async comparePassword(args: ComparePasswordArgs): Promise<boolean> {
    const { plainText, hash } = args.input;

    return await compare(plainText, hash);
  }

  private isPasswordAlreadyHashed(password: string) {
    return password.startsWith('$2a$10') || password.startsWith('$2b$10');
  }
}
