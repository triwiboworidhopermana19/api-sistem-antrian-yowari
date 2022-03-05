import { Module } from '@nestjs/common';
import { PasienAntrianService } from './pasien-antrian.service';
import { PasienAntrianController } from './pasien-antrian.controller';
import { CheckPasienAntrianByIdConstraint } from './decorator';
import { JadwalPraktekModule } from '../jadwal-praktek';
import { KapasitasAntrianModule } from '../kapasitas-antrian';
import { PasienModule } from '../pasien/pasien.module';
import { PasienAnakModule } from '../pasien-anak';
import { UserModule } from '../user';

@Module({
  imports: [
    UserModule,
    JadwalPraktekModule,
    KapasitasAntrianModule,
    PasienModule,
    PasienAnakModule,
  ],
  providers: [PasienAntrianService, CheckPasienAntrianByIdConstraint],
  controllers: [PasienAntrianController],
  exports: [PasienAntrianService, CheckPasienAntrianByIdConstraint],
})
export class PasienAntrianModule {}
