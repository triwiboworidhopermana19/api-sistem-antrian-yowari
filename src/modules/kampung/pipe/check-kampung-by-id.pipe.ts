import {
  ArgumentMetadata,
  Inject,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IKampungService } from '../interfaces';
import { KampungService } from '../kampung.service';

export class CheckKampungByIdPipe implements PipeTransform {
  constructor(
    @Inject(KampungService) private readonly kampungService: IKampungService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const kampung = await this.kampungService.kampung({
      where: {
        id: value,
      },
    });

    if (!kampung) {
      throw new NotFoundException('Kampung cannot be found!');
    }

    return value;
  }
}
