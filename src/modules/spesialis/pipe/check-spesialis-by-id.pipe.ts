import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { SpesialisService } from '..';
import { ISpesialisService } from '../interfaces';

@Injectable()
export class CheckSpesialisByIdPipe implements PipeTransform {
  constructor(
    @Inject(SpesialisService)
    private readonly spesialisService: ISpesialisService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const specialist = await this.spesialisService.specialist({
      where: {
        id: value,
      },
    });

    if (!specialist) {
      throw new NotFoundException('Spesialis could not be found');
    }

    return value;
  }
}
