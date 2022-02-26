import { PartialType } from '@nestjs/mapped-types';
import { CreateJadwalPraktekDto } from './create-jadwal-praktek.dto';

export class UpdateJadwalPraktekDto extends PartialType(
  CreateJadwalPraktekDto,
) {}
