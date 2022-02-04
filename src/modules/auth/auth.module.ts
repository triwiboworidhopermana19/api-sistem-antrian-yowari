import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '../user/user.module';
import {
  RefreshTokenStrategy,
  LogoutStrategy,
  JwtStrategy,
} from './strategies';

@Module({
  imports: [UserModule],
  providers: [AuthService, JwtStrategy, RefreshTokenStrategy, LogoutStrategy],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
