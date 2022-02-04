import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../../../common/interfaces';
import { IAuthService, IJwtPayload } from '../interfaces';
import { AuthService } from '../auth.service';
import { Request } from 'express';
import { PrismaService } from '../../../modules/prisma';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService<EnvironmentVariables>,
    private readonly prismaService: PrismaService,
    @Inject(AuthService) private readonly authService: IAuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: IJwtPayload) {
    // Get access token from header
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);

    // Check if access token is revoked
    const dbToken = await this.prismaService.accessToken.findFirst({
      where: {
        accessToken: token,
      },
    });

    if (dbToken.revoked) {
      throw new UnauthorizedException('Access token already revoked');
    }

    const validatedUser = await this.authService.validateUser({
      input: {
        username: payload.aud,
      },
    });

    if (validatedUser) {
      return validatedUser;
    }

    throw new UnauthorizedException('Invalid access token');
  }
}
