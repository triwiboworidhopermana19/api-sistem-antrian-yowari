import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma';
import { RoleModule } from './modules/role';

@Module({
  imports: [PrismaModule, RoleModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
