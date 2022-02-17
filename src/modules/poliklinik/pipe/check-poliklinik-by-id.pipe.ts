import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { PoliklinikService } from '../poliklinik.service';
import { IPoliklinikService } from '../interfaces';

@Injectable()
export class CheckPoliklinikByIdPipe implements PipeTransform {
  constructor(
    @Inject(PoliklinikService)
    private readonly poliklinikService: IPoliklinikService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const poliklinik = await this.poliklinikService.poliklinik({
      where: {
        id: value,
      },
    });

    if (!poliklinik) {
      throw new NotFoundException('Poliklinik could not be found');
    }

    return value;
  }
}
