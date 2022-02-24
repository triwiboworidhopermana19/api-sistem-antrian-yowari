import { Module } from '@nestjs/common';
import { DokterService } from './dokter.service';
import { DokterController } from './dokter.controller';
import { UserModule } from '../user';
import { CheckDokterByIdConstraint } from './decorator';

@Module({
  imports: [UserModule],
  providers: [DokterService, CheckDokterByIdConstraint],
  controllers: [DokterController],
  exports: [DokterService, CheckDokterByIdConstraint],
})
export class DokterModule {}
