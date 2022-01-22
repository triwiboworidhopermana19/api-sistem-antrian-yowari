import { Prisma, User } from '@prisma/client';

interface ComparePasswordInput {
  plainText: string;
  hash: string;
}

export interface ComparePasswordArgs {
  input: ComparePasswordInput;
}

export interface IUserService {
  createUser(args: Prisma.UserCreateArgs): Promise<User>;
  user(args: Prisma.UserFindUniqueArgs): Promise<User>;
  users(args: Prisma.UserFindManyArgs): Promise<User[]>;
  updateUser(args: Prisma.UserUpdateArgs): Promise<User>;
  deleteUser(args: Prisma.UserDeleteArgs): Promise<User>;
  comparePassword(args: ComparePasswordArgs): Promise<boolean>;
}
