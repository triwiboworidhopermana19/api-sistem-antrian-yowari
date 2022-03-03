import { Module } from '@nestjs/common';
import { KapasitasAntrianService } from './kapasitas-antrian.service';
import { KapasitasAntrianController } from './kapasitas-antrian.controller';

@Module({
  providers: [KapasitasAntrianService],
  controllers: [KapasitasAntrianController],
})
export class KapasitasAntrianModule {}
