import { IsJWT, IsNotEmpty, IsString } from 'class-validator';

export class LogoutDto {
  @IsNotEmpty()
  @IsString()
  @IsJWT()
  accessToken: string;
}
