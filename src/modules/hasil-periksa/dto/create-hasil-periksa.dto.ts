import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { CheckPasienAntrianById } from '../../../modules/pasien-antrian/decorator';

export class CreateHasilPeriksaDto {
  @IsNotEmpty()
  @IsString()
  catatanDokter: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckPasienAntrianById()
  pasienAntrianId: string;
}
