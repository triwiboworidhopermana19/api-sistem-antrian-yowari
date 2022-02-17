import { Module } from '@nestjs/common';
import { PoliklinikService } from './poliklinik.service';
import { PoliklinikController } from './poliklinik.controller';
import { CheckPoliklinikByIdConstraint } from './decorator';

@Module({
  providers: [PoliklinikService, CheckPoliklinikByIdConstraint],
  controllers: [PoliklinikController],
  exports: [PoliklinikService, CheckPoliklinikByIdConstraint],
})
export class PoliklinikModule {}
