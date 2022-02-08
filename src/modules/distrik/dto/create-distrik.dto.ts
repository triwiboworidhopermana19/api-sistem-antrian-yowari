import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateDistrikDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  nama: string;
}
