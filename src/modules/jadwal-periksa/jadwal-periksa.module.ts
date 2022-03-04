import { Module } from '@nestjs/common';
import { JadwalPeriksaService } from './jadwal-periksa.service';
import { JadwalPeriksaController } from './jadwal-periksa.controller';
import { CheckJadwalPeriksaByIdConstraint } from './decorator';

@Module({
  providers: [JadwalPeriksaService, CheckJadwalPeriksaByIdConstraint],
  controllers: [JadwalPeriksaController],
  exports: [JadwalPeriksaService, CheckJadwalPeriksaByIdConstraint],
})
export class JadwalPeriksaModule {}
