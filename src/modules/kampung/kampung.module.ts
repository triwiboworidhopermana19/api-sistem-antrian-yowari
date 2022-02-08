import { Module } from '@nestjs/common';
import { KampungService } from './kampung.service';
import { KampungController } from './kampung.controller';
import { CheckKampungByIdConstraint } from './decorator';

@Module({
  controllers: [KampungController],
  providers: [KampungService, CheckKampungByIdConstraint],
  exports: [KampungService],
})
export class KampungModule {}
