import { PartialType } from '@nestjs/mapped-types';
import { CreatePoliklinikDto } from './create-poliklinik.dto';

export class UpdatePoliklinikDto extends PartialType(CreatePoliklinikDto) {}
