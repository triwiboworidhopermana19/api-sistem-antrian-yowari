import { Module } from '@nestjs/common';
import { HasilPeriksaService } from './hasil-periksa.service';
import { HasilPeriksaController } from './hasil-periksa.controller';
import { CheckHasilPeriksaByIdConstraint } from './decorator';
import { PasienAntrianModule } from '../pasien-antrian/pasien-antrian.module';

@Module({
  imports: [PasienAntrianModule],
  providers: [HasilPeriksaService, CheckHasilPeriksaByIdConstraint],
  controllers: [HasilPeriksaController],
  exports: [HasilPeriksaService, CheckHasilPeriksaByIdConstraint],
})
export class HasilPeriksaModule {}
