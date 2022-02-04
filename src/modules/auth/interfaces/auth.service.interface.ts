import { User } from '@prisma/client';

export interface ValidateUserInput {
  username: string;
  password?: string;
}

export interface ValidateUserArgs {
  input: ValidateUserInput;
}

export interface GenerateAccessTokenInput {
  sub: string;
  aud: string;
}

export interface GenerateAccessTokenArgs {
  input: GenerateAccessTokenInput;
}

export type GenerateRefreshTokenInput = GenerateAccessTokenInput;

export type GenerateRefreshTokenArgs = GenerateAccessTokenArgs;

export interface CheckStatusUserInput {
  user: User;
}

export interface CheckStatusUserArgs {
  input: CheckStatusUserInput;
}

export interface IAuthService {
  validateUser(args: ValidateUserArgs): Promise<User>;
  checkStatusUser(args: CheckStatusUserArgs): Promise<void>;
  generateAccessToken(args: GenerateAccessTokenArgs): Promise<string>;
  generateRefreshToken(args: GenerateRefreshTokenArgs): Promise<string>;
}
