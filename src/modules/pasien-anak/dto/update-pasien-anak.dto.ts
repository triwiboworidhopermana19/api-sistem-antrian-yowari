import { PartialType } from '@nestjs/mapped-types';
import { CreatePasienAnakDto } from './create-pasien-anak.dto';

export class UpdatePasienAnakDto extends PartialType(CreatePasienAnakDto) {}
