import { PartialType } from '@nestjs/mapped-types';
import { CreateDistrikDto } from './create-distrik.dto';

export class UpdateDistrikDto extends PartialType(CreateDistrikDto) {}
