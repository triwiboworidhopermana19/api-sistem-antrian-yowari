import { PartialType } from '@nestjs/mapped-types';
import { CreateKampungDto } from './create-kampung.dto';

export class UpdateKampungDto extends PartialType(CreateKampungDto) {}
