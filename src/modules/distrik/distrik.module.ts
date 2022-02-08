import { Module } from '@nestjs/common';
import { DistrikService } from './distrik.service';
import { DistrikController } from './distrik.controller';
import { CheckDistrikByIdConstraint } from './decorator';

@Module({
  providers: [DistrikService, CheckDistrikByIdConstraint],
  controllers: [DistrikController],
  exports: [DistrikService, CheckDistrikByIdConstraint],
})
export class DistrikModule {}
