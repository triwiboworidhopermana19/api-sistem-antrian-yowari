import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../../../common/interfaces';
import { AuthService } from '../auth.service';
import { IAuthService, IJwtPayload } from '../interfaces';
import { PrismaService } from '../../../modules/prisma';
import { Request } from 'express';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'refresh-token',
) {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
    private readonly prismaService: PrismaService,
    @Inject(AuthService) private readonly authService: IAuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => {
          if (req.body.refreshToken) {
            return req.body.refreshToken;
          }

          return configService.get('NODE_ENV') === 'production'
            ? req.signedCookies['refresh-token']
            : req.cookies['refresh-token'];
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get('REFRESH_TOKEN_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: IJwtPayload) {
    const validatedUser = await this.authService.validateUser({
      input: {
        username: payload.aud,
      },
    });

    if (validatedUser) {
      // get token from request body or cookie
      const refreshToken = req.body.refreshToken
        ? req.body.refreshToken
        : this.configService.get('NODE_ENV') === 'production'
        ? req.signedCookies['refresh-token']
        : req.cookies['refresh-token'];

      // Check if refresh token already used by checking revoked is true
      const dbRefreshToken = await this.prismaService.refreshToken.findFirst({
        where: {
          refreshToken,
        },
      });

      if (dbRefreshToken.revoked) {
        throw new UnauthorizedException('Refresh token already revoked');
      }

      // Revoke old access token and old refresh token
      await this.prismaService.accessToken.update({
        where: {
          id: dbRefreshToken.accessTokenId,
        },
        data: {
          revoked: true,
        },
      });

      await this.prismaService.refreshToken.update({
        where: {
          id: dbRefreshToken.id,
        },
        data: {
          revoked: true,
        },
      });

      return validatedUser;
    }

    throw new UnauthorizedException('Invalid refresh token');
  }
}
