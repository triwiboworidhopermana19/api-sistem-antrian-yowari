import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsIn,
  IsNumber,
  Max,
  IsArray,
  ValidateNested,
} from 'class-validator';

export class OrderField {
  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  id?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  namaRole?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  createdAt?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  updatedAt?: 'asc' | 'desc';
}

export class FindManyRoleDto {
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
