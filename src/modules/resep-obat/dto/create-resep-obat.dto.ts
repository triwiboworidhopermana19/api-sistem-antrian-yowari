import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { CheckHasilPeriksaById } from '../../../modules/hasil-periksa/decorator';

export class CreateResepObatDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  anjuran: number;

  @IsNotEmpty()
  @IsString()
  pemakaian: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckHasilPeriksaById()
  hasilPeriksaId: string;
}
