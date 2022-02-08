import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';
import { CheckDistrikById } from '../../../modules/distrik/decorator';

export class CreateKampungDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(5)
  rt: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(5)
  rw: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckDistrikById()
  distrikId: string;
}
