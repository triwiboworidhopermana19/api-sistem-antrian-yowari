import { Module } from '@nestjs/common';
import { PasienService } from './pasien.service';
import { PasienController } from './pasien.controller';
import { CheckPasienByIdConstraint } from './decorator';
import { UserModule } from '../user';

@Module({
  imports: [UserModule],
  providers: [PasienService, CheckPasienByIdConstraint],
  controllers: [PasienController],
  exports: [PasienService, CheckPasienByIdConstraint],
})
export class PasienModule {}
