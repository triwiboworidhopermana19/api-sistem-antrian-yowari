import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { CheckPasienById } from '../../../modules/pasien/decorator';
import { StatusPeriksa } from '../../../common/enums';
import { CheckPasienAnakById } from '../../../modules/pasien-anak/decorator';
import { CheckJadwalPraktekById } from '../../../modules/jadwal-praktek/decorator';
import { DAY_IN_ID } from '../../../common/constants';

export class CreatePasienAntrianDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  nomorUrut: number;

  @IsNotEmpty()
  @IsString()
  @IsEnum(StatusPeriksa, { each: true })
  status: StatusPeriksa = StatusPeriksa.BP;

  @IsNotEmpty()
  @IsString()
  @IsIn(DAY_IN_ID, { each: true })
  hari: string;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  tgl: Date;

  @IsOptional()
  @IsString()
  @IsUUID()
  @CheckPasienById()
  pasienId?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  @CheckPasienAnakById()
  pasienAnakId?: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckJadwalPraktekById()
  jadwalPraktekId?: string;
}
