import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma';
import { RoleModule } from './modules/role';
import { UserModule } from './modules/user';
import { AuthModule } from './modules/auth';
import { CoreModule } from './modules/core';

@Module({
  imports: [CoreModule, PrismaModule, RoleModule, UserModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
