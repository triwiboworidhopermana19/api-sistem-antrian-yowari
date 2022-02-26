import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../../common/interfaces';
import { AuthService } from './auth.service';
import { LoginDto } from './dto';
import { IAuthService } from './interfaces';
import { Request, Response } from 'express';
import { JwtAuthGuard, LogoutGuard, RefreshTokenGuard } from './guards';
import { omitObject } from '../../common/functions';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
    private readonly prismaService: PrismaService,
    @Inject(AuthService) private readonly authService: IAuthService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { username, password } = loginDto;

    const user = await this.authService.validateUser({
      input: {
        username,
        password,
      },
    });

    await this.authService.checkStatusUser({
      input: {
        user,
      },
    });

    const accessToken = await this.authService.generateAccessToken({
      input: {
        sub: user.id,
        aud: user.username,
      },
    });

    const refreshToken = await this.authService.generateRefreshToken({
      input: {
        sub: user.id,
        aud: user.username,
      },
    });

    await this.prismaService.accessToken.create({
      data: {
        accessToken,
        revoked: false,
        userId: user.id,
        refreshToken: {
          create: {
            refreshToken,
            revoked: false,
          },
        },
      },
    });

    res.cookie('refresh-token', refreshToken, {
      // Convert from second to millisecond
      maxAge: +this.configService.get('REFRESH_TOKEN_EXP') * 1000,
      httpOnly: this.configService.get('NODE_ENV') === 'production',
      signed: this.configService.get('NODE_ENV') === 'production',
      secure: this.configService.get('NODE_ENV') === 'production',
      sameSite: 'lax',
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    await this.authService.checkStatusUser({
      input: {
        user: req.user as User,
      },
    });

    const accessToken = await this.authService.generateAccessToken({
      input: {
        sub: req.user.id,
        aud: req.user.username,
      },
    });

    const refreshToken = await this.authService.generateRefreshToken({
      input: {
        sub: req.user.id,
        aud: req.user.username,
      },
    });

    await this.prismaService.accessToken.create({
      data: {
        accessToken,
        revoked: false,
        userId: req.user.id,
        refreshToken: {
          create: {
            refreshToken,
            revoked: false,
          },
        },
      },
    });

    res.clearCookie('refresh-token');

    res.cookie('refresh-token', refreshToken, {
      // Convert from second to millisecond
      maxAge: +this.configService.get('REFRESH_TOKEN_EXP') * 1000,
      httpOnly: this.configService.get('NODE_ENV') === 'production',
      signed: this.configService.get('NODE_ENV') === 'production',
      secure: this.configService.get('NODE_ENV') === 'production',
      sameSite: 'lax',
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  @Post('logout')
  @UseGuards(LogoutGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Res({ passthrough: true }) res: Response): Promise<void> {
    res.clearCookie('refresh-token');

    return;
  }

  @Get('user')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async user(@Req() req: Request): Promise<Partial<Express.User>> {
    return omitObject(req.user, ['password']);
  }
}
