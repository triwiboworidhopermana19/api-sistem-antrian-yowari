import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IPasienAntrianService } from '../interfaces';
import { PasienAntrianService } from '../pasien-antrian.service';

@Injectable()
export class CheckPasienAntrianByIdPipe implements PipeTransform {
  constructor(
    @Inject(PasienAntrianService)
    private readonly pasienAntrianService: IPasienAntrianService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const pasienAntrian = await this.pasienAntrianService.pasienAntrian({
      where: {
        id: value,
      },
    });

    if (!pasienAntrian) {
      throw new NotFoundException('Pasien antrian cannot be found!');
    }

    return value;
  }
}
