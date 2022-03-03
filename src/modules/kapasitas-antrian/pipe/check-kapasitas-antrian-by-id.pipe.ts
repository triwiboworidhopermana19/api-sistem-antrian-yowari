import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IKapasitasAntrianService } from '../interfaces';
import { KapasitasAntrianService } from '../kapasitas-antrian.service';

@Injectable()
export class CheckKapasitasAntrianByIdPipe implements PipeTransform {
  constructor(
    @Inject(KapasitasAntrianService)
    private readonly kapasitasAntrianService: IKapasitasAntrianService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const kapasitasAntrian =
      await this.kapasitasAntrianService.kapasitasAntrian({
        where: {
          id: value,
        },
      });

    if (!kapasitasAntrian) {
      throw new NotFoundException('Kapasitas antrian cannot be found');
    }

    return value;
  }
}
