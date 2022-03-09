import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsIn,
  IsArray,
  IsNumber,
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
  nama?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  anjuran?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  pemakaian?: 'asc' | 'desc';
}

export class FindManyResepObatDto {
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
