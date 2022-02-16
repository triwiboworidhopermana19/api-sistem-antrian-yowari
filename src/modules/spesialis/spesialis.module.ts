import { Module } from '@nestjs/common';
import { SpesialisService } from './spesialis.service';
import { SpesialisController } from './spesialis.controller';
import { CheckSpesialisByIdConstraint } from './decorator';

@Module({
  providers: [SpesialisService, CheckSpesialisByIdConstraint],
  controllers: [SpesialisController],
  exports: [SpesialisService, CheckSpesialisByIdConstraint],
})
export class SpesialisModule {}
