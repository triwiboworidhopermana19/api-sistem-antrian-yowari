import { Module } from '@nestjs/common';
import { DiagnosaService } from './diagnosa.service';
import { DiagnosaController } from './diagnosa.controller';
import { CheckDiagnosaByIdConstraint } from './decorator';
import { HasilPeriksaModule } from '../hasil-periksa';

@Module({
  imports: [HasilPeriksaModule],
  providers: [DiagnosaService, CheckDiagnosaByIdConstraint],
  controllers: [DiagnosaController],
  exports: [DiagnosaService, CheckDiagnosaByIdConstraint],
})
export class DiagnosaModule {}
