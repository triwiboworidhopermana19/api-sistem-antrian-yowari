import { PartialType } from '@nestjs/mapped-types';
import { CreatePasienAntrianDto } from './create-pasien-antrian.dto';

export class UpdatePasienAntrianDto extends PartialType(
  CreatePasienAntrianDto,
) {}
