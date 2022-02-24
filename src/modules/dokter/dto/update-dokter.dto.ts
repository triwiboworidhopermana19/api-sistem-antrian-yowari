import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateDokterDto } from './create-dokter.dto';

export class UpdateDokterDto extends PartialType(
  OmitType(CreateDokterDto, ['password'] as const),
) {}
