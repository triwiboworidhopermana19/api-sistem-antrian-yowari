import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IJadwalPeriksaService } from '../interfaces';
import { JadwalPeriksaService } from '../jadwal-periksa.service';

@Injectable()
export class CheckJadwalPeriksaByIdPipe implements PipeTransform {
  constructor(
    @Inject(JadwalPeriksaService)
    private readonly jadwalPeriksaService: IJadwalPeriksaService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const jadwalPeriksa = await this.jadwalPeriksaService.jadwalPeriksa({
      where: {
        id: value,
      },
    });

    if (!jadwalPeriksa) {
      throw new NotFoundException('Jadwal periksa cannot be found!');
    }

    return value;
  }
}
