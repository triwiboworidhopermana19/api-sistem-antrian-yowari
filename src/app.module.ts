import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma';
import { RoleModule } from './modules/role';
import { UserModule } from './modules/user';
import { AuthModule } from './modules/auth';
import { CoreModule } from './modules/core';
import { DistrikModule } from './modules/distrik';
import { KampungModule } from './modules/kampung';
import { PasienModule } from './modules/pasien';

@Module({
  imports: [
    CoreModule,
    PrismaModule,
    RoleModule,
    UserModule,
    AuthModule,
    DistrikModule,
    KampungModule,
    PasienModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
