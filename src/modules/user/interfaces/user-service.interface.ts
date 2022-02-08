import { Prisma, User } from '@prisma/client';

interface ComparePasswordInput {
  plainText: string;
  hash: string;
}

interface HashPasswordInput {
  plainTextPassword: string;
}

export interface ComparePasswordArgs {
  input: ComparePasswordInput;
}

export interface HashPasswordArgs {
  input: HashPasswordInput;
}

export interface IUserService {
  createUser(args: Prisma.UserCreateArgs): Promise<User>;
  user(args: Prisma.UserFindUniqueArgs): Promise<User>;
  users(args: Prisma.UserFindManyArgs): Promise<User[]>;
  updateUser(args: Prisma.UserUpdateArgs): Promise<User>;
  deleteUser(args: Prisma.UserDeleteArgs): Promise<User>;
  hashPassword(args: HashPasswordArgs): Promise<string>;
  comparePassword(args: ComparePasswordArgs): Promise<boolean>;
}
