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
  nomorUrut?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  status?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  hari?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  tgl?: 'asc' | 'desc';
}

export class FindManyPasienAntrianDto {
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
