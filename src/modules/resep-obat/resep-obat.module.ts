import { Module } from '@nestjs/common';
import { ResepObatService } from './resep-obat.service';
import { ResepObatController } from './resep-obat.controller';
import { CheckResepObatByIdConstraint } from './decorator';

@Module({
  providers: [ResepObatService, CheckResepObatByIdConstraint],
  controllers: [ResepObatController],
  exports: [ResepObatService, CheckResepObatByIdConstraint],
})
export class ResepObatModule {}
