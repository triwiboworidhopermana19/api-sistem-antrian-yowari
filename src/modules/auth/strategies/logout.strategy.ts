import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../../../common/interfaces';
import { Request } from 'express';
import { PrismaService } from '../../../modules/prisma';
import { IJwtPayload } from '../interfaces';

@Injectable()
export class LogoutStrategy extends PassportStrategy(Strategy, 'logout') {
  constructor(
    configService: ConfigService<EnvironmentVariables>,
    private readonly prismaService: PrismaService,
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

    // Check if token already revoked
    const dbToken = await this.prismaService.accessToken.findFirst({
      where: {
        accessToken: token,
      },
    });

    if (dbToken.revoked) {
      return await this.prismaService.user.findUnique({
        where: {
          username: payload.aud,
        },
      });
    }

    // Revoke access token and refresh token

    await this.prismaService.accessToken.update({
      where: {
        id: dbToken.id,
      },
      data: {
        revoked: true,
      },
    });

    await this.prismaService.refreshToken.updateMany({
      where: {
        accessTokenId: dbToken.id,
      },
      data: {
        revoked: true,
      },
    });

    return await this.prismaService.user.findUnique({
      where: {
        username: payload.aud,
      },
    });
  }
}
