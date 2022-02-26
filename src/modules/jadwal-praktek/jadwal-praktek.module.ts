import { Module } from '@nestjs/common';
import { JadwalPraktekService } from './jadwal-praktek.service';
import { JadwalPraktekController } from './jadwal-praktek.controller';
import { CheckJadwalPraktekByIdConstraint } from './decorator';

@Module({
  providers: [JadwalPraktekService, CheckJadwalPraktekByIdConstraint],
  controllers: [JadwalPraktekController],
  exports: [JadwalPraktekService, CheckJadwalPraktekByIdConstraint],
})
export class JadwalPraktekModule {}
