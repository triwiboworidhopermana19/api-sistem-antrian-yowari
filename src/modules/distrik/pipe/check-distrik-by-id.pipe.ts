import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { DistrikService } from '../distrik.service';
import { IDistrikService } from '../interfaces';

@Injectable()
export class CheckDistrikByIdPipe implements PipeTransform {
  constructor(
    @Inject(DistrikService) private readonly distrikService: IDistrikService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const distrik = await this.distrikService.distrik({
      where: { id: value },
    });

    if (!distrik) {
      throw new NotFoundException('Distrik cannot be found!');
    }

    return value;
  }
}
