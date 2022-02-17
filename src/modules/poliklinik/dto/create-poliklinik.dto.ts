import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreatePoliklinikDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;
}
