import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IJadwalPraktekService } from '../interfaces';
import { JadwalPraktekService } from '../jadwal-praktek.service';

@Injectable()
export class CheckJadwalPraktekByIdPipe implements PipeTransform {
  constructor(
    @Inject(JadwalPraktekService)
    private readonly jadwalPraktekService: IJadwalPraktekService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const jadwalPraktek = await this.jadwalPraktekService.jadwalPraktek({
      where: {
        id: value,
      },
    });

    if (!jadwalPraktek) {
      throw new NotFoundException('Jadwal praktek cannot be found!');
    }

    return value;
  }
}
