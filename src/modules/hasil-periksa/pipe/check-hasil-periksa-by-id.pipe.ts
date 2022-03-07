import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { HasilPeriksaService } from '../hasil-periksa.service';
import { IHasilPeriksaService } from '../interfaces';

@Injectable()
export class CheckHasilPeriksaByIdPipe implements PipeTransform {
  constructor(
    @Inject(HasilPeriksaService)
    private readonly hasilPeriksaService: IHasilPeriksaService,
  ) {}

  async transform(value: any, metadata: ArgumentMetadata) {
    const hasilPeriksa = await this.hasilPeriksaService.hasilPeriksa({
      where: {
        id: value,
      },
    });

    if (!hasilPeriksa) {
      throw new NotFoundException('Hasil periksa cannot be found!');
    }

    return value;
  }
}
