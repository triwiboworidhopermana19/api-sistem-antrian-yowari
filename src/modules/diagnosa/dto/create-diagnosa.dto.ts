import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';
import { CheckHasilPeriksaById } from '../../../modules/hasil-periksa/decorator';

export class CreateDiagnosaDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckHasilPeriksaById()
  hasilPeriksaId: string;
}
