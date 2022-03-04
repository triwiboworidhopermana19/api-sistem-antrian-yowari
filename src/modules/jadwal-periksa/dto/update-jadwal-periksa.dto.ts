import { PartialType } from '@nestjs/mapped-types';
import { CreateJadwalPeriksaDto } from './create-jadwal-periksa.dto';

export class UpdateJadwalPeriksaDto extends PartialType(
  CreateJadwalPeriksaDto,
) {}
