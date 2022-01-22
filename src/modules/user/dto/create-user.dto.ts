import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Status } from '../../../common/enums';
import { CheckRoleById } from '../../../modules/role/decorators';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  username: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(Status))
  status: Status = Status.Aktif;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckRoleById({
    message: 'Role with id $value cannot be found',
  })
  roleId: string;
}
