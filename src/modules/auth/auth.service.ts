import {
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { generate } from 'rand-token';
import { EnvironmentVariables } from 'src/common/interfaces';
import { IUserService } from '../user/interfaces';
import { UserService } from '../user/user.service';
import {
  GenerateAccessTokenArgs,
  IAuthService,
  ValidateUserArgs,
  GenerateRefreshTokenArgs,
  CheckStatusUserArgs,
} from './interfaces';

@Injectable()
export class AuthService implements IAuthService {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
    private readonly jwtService: JwtService,
    @Inject(UserService) private readonly userService: IUserService,
  ) {}

  async validateUser(args: ValidateUserArgs): Promise<User> {
    const { username, password } = args.input;

    const user = await this.userService.user({ where: { username } });

    if (user) {
      if (password) {
        const isPasswordValid = await this.userService.comparePassword({
          input: {
            plainText: password,
            hash: user.password,
          },
        });

        if (isPasswordValid) {
          return user;
        }

        throw new UnauthorizedException('The given credentials was invalid');
      }

      return user;
    }

    throw new UnauthorizedException('The given credentials was invalid');
  }

  async checkStatusUser(args: CheckStatusUserArgs): Promise<void> {
    const { user } = args.input;

    if (user.status === 'B') {
      throw new ForbiddenException('This user has been blocked');
    }

    return;
  }

  async generateAccessToken(args: GenerateAccessTokenArgs): Promise<string> {
    const { sub, aud } = args.input;

    return await this.jwtService.signAsync(
      {
        sub,
        aud,
        jti: generate(36),
      },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: +this.configService.get('JWT_EXP'),
      },
    );
  }

  async generateRefreshToken(args: GenerateRefreshTokenArgs): Promise<string> {
    const { sub, aud } = args.input;

    return await this.jwtService.signAsync(
      {
        sub,
        aud,
        jti: generate(36),
      },
      {
        secret: this.configService.get('REFRESH_TOKEN_SECRET'),
        expiresIn: +this.configService.get('REFRESH_TOKEN_EXP'),
      },
    );
  }
}
