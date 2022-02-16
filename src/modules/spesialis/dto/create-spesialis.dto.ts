import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateSpesialisDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  kode: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;
}
