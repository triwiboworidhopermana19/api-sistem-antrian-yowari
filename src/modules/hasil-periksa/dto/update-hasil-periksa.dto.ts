import { PartialType } from '@nestjs/mapped-types';
import { CreateHasilPeriksaDto } from './create-hasil-periksa.dto';

export class UpdateHasilPeriksaDto extends PartialType(CreateHasilPeriksaDto) {}
