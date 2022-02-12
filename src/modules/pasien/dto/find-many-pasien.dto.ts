import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  ValidateNested,
} from 'class-validator';

class OrderField {
  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  id?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  noRegistrasi?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  nik?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaLengkap?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  tempatLahir?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  tglLahir?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  jenisKelamin?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  agama?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  email?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  asal?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  suku?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  pendidikan?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  noTelp?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  photo?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaSuami?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaIstri?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaAyah?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaIbu?: 'asc' | 'desc';
}

export class FindManyPasienDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  skip?: number = 0;

  @IsOptional()
  @IsNumber()
  @Max(100)
  @Type(() => Number)
  take?: number = 100;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderField)
  order?: Array<OrderField>;
}
