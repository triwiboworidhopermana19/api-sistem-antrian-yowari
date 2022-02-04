import { plainToClass, Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateIf,
  validateSync,
} from 'class-validator';
import { Environment } from '../enums';
import { EnvironmentVariables as IEnvironmentVariables } from '../interfaces';

class EnvironmentVariables implements IEnvironmentVariables {
  @IsNotEmpty()
  @IsString()
  @IsEnum(Environment)
  NODE_ENV: string;

  @IsNotEmpty()
  @IsString()
  DATABASE_URL: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  PORT: number;

  @ValidateIf((o) => o.NODE_ENV === 'production' || o.NODE_ENV === 'staging')
  @IsNotEmpty()
  @IsString()
  JWT_SECRET = 'secret';

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  JWT_EXP: number;

  @ValidateIf((o) => o.NODE_ENV === 'production' || o.NODE_ENV === 'staging')
  @IsNotEmpty()
  @IsString()
  REFRESH_TOKEN_SECRET = 'secret';

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  REFRESH_TOKEN_EXP: number;

  @IsNotEmpty()
  @IsString()
  REDIS_HOST = 'localhost';

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  REDIS_PORT = 6379;

  @IsNotEmpty()
  @IsString()
  REDIS_USERNAME: string;

  @ValidateIf((o) => o.NODE_ENV === 'production' || o.NODE_ENV === 'staging')
  @IsNotEmpty()
  @IsString()
  REDIS_PASSWORD: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  REDIS_DATABASE: number;

  @ValidateIf((o) => o.NODE_ENV === 'production' || o.NODE_ENV === 'staging')
  @IsNotEmpty()
  @IsString()
  COOKIE_SECRET = 'secret';

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  COOKIE_MAX_AGE = 60000;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  CACHE_TTL = 3600;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  CACHE_MAX = 100;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
