import {
  ArgumentMetadata,
  Inject,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IPasienAnakService } from '../interfaces';
import { PasienAnakService } from '../pasien-anak.service';

export class CheckPasienAnakByIdPipe implements PipeTransform {
  constructor(
    @Inject(PasienAnakService)
    private readonly pasienAnakService: IPasienAnakService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const pasienAnak = await this.pasienAnakService.pasienAnak({
      where: {
        id: value,
      },
    });

    if (!pasienAnak) {
      throw new NotFoundException('Pasien anak could not be found');
    }

    return value;
  }
}
