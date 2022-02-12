import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { JenisKelamin, Agama, GolonganDarah } from '../../../common/enums';

export class CreatePasienDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nik: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  namaLengkap: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  tempatLahir: string;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  tglLahir: Date;

  @IsNotEmpty()
  @IsString()
  @IsEnum(JenisKelamin, { each: true })
  jenisKelamin: JenisKelamin;

  @IsNotEmpty()
  @IsString()
  @IsEnum(Agama, { each: true })
  agama: Agama;

  @IsNotEmpty()
  @IsString()
  @IsEnum(GolonganDarah, { each: true })
  golDarah: GolonganDarah;

  @ValidateIf((o) => o.email)
  @IsString()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  asal: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  suku: string;

  @ValidateIf((o) => o.pendidikan)
  @IsString()
  @MaxLength(255)
  pendidikan?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  noTelp: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  photo: string;

  @ValidateIf((o) => o.namaSuami)
  @IsString()
  @MaxLength(255)
  namaSuami?: string;

  @ValidateIf((o) => o.namaIstri)
  @IsString()
  @MaxLength(255)
  namaIstri?: string;

  @ValidateIf((o) => o.namaAyah)
  @IsString()
  @MaxLength(255)
  namaAyah?: string;

  @ValidateIf((o) => o.namaIbu)
  @IsString()
  @MaxLength(255)
  namaIbu?: string;
}
