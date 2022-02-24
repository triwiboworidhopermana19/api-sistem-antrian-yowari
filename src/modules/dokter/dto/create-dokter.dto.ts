import { GolonganDarah, JenisKelamin } from '@prisma/client';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CheckPoliklinikById } from '../../../modules/poliklinik/decorator';
import { CheckSpesialisById } from '../../../modules/spesialis/decorator';
import { Agama } from '../../../common/enums';
import { Type } from 'class-transformer';

export class CreateDokterDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nip: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckSpesialisById()
  spesialisId: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckPoliklinikById()
  poliklinikId: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(Agama, { each: true })
  agama: Agama;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  asal: string;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsEnum(GolonganDarah, { each: true })
  golDarah: GolonganDarah;

  @IsNotEmpty()
  @IsString()
  @IsEnum(JenisKelamin, { each: true })
  jenisKelamin: JenisKelamin;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  namaLengkap: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(15)
  noTelp: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  pendidikan?: string;

  @IsNotEmpty()
  @IsString()
  photo: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  suku: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  tempatLahir: string;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  tglLahir: Date;
}
