import { Module } from '@nestjs/common';
import { PasienAnakService } from './pasien-anak.service';
import { PasienAnakController } from './pasien-anak.controller';
import { CheckPasienAnakByIdConstraint } from './decorator';
import { UserModule } from '../user';

@Module({
  imports: [UserModule],
  providers: [PasienAnakService, CheckPasienAnakByIdConstraint],
  controllers: [PasienAnakController],
  exports: [CheckPasienAnakByIdConstraint],
})
export class PasienAnakModule {}
