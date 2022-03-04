import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, IsIn, IsDate } from 'class-validator';
import { DAY_IN_ID } from '../../../common/constants';

export class CreateJadwalPeriksaDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(DAY_IN_ID, { each: true })
  hari: string;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  tgl: Date;
}
