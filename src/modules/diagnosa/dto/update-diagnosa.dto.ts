import { PartialType } from '@nestjs/mapped-types';
import { CreateDiagnosaDto } from './create-diagnosa.dto';

export class UpdateDiagnosaDto extends PartialType(CreateDiagnosaDto) {}
