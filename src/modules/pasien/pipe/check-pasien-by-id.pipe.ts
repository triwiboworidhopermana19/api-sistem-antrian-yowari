import {
  ArgumentMetadata,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { PasienService } from '../pasien.service';

@Injectable()
export class CheckPasienByIdPipe implements PipeTransform {
  constructor(private readonly pasienService: PasienService) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const pasien = await this.pasienService.pasien({
      where: {
        id: value,
      },
    });

    if (!pasien) {
      throw new NotFoundException('Pasien cannot be found');
    }

    return value;
  }
}
