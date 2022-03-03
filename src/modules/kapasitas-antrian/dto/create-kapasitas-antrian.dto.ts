import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';
import { CheckJadwalPraktekById } from '../../jadwal-praktek/decorator';

export class CreateKapasitasAntrianDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  kuota: number;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  @CheckJadwalPraktekById()
  jadwalPraktekId: string;
}
