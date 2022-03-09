import { PartialType } from '@nestjs/mapped-types';
import { CreateResepObatDto } from './create-resep-obat.dto';

export class UpdateResepObatDto extends PartialType(CreateResepObatDto) {}
