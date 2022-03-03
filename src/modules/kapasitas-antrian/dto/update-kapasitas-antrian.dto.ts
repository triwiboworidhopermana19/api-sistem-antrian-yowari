import { PartialType } from '@nestjs/mapped-types';
import { CreateKapasitasAntrianDto } from './create-kapasitas-antrian.dto';

export class UpdateKapasitasAntrianDto extends PartialType(
  CreateKapasitasAntrianDto,
) {}
