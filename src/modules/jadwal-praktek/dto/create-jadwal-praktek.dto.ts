import { Type } from 'class-transformer';
import {
  IsDate,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
} from 'class-validator';
import { CheckDokterById } from '../../../modules/dokter/decorator';
import { DAY_IN_ID } from '../../../common/constants';

export class CreateJadwalPraktekDto {
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  jamMulai: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  jamSelesai: Date;

  @IsNotEmpty()
  @IsString()
  @IsIn(DAY_IN_ID, { each: true })
  hari: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckDokterById()
  dokterId: string;

  @IsNotEmpty()
  @IsNumber()
  kuota: number;
}
