import { PartialType } from '@nestjs/mapped-types';
import { CreateSpesialisDto } from './create-spesialis.dto';

export class UpdateSpesialisDto extends PartialType(CreateSpesialisDto) {}
