import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { DokterService } from '../dokter.service';
import { IDokterService } from '../interfaces';

@Injectable()
export class CheckDokterByIdPipe implements PipeTransform {
  constructor(
    @Inject(DokterService) private readonly dokterService: IDokterService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const dokter = await this.dokterService.dokter({
      where: {
        id: value,
      },
    });

    if (!dokter) {
      throw new NotFoundException('Dokter cannot be found!');
    }

    return value;
  }
}
