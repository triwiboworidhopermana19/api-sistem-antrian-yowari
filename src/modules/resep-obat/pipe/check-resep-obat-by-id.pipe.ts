import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IResepObatService } from '../interfaces';
import { ResepObatService } from '../resep-obat.service';

@Injectable()
export class CheckResepObatByIdPipe implements PipeTransform {
  constructor(
    @Inject(ResepObatService)
    private readonly resepObatService: IResepObatService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const resepObat = await this.resepObatService.resepObat({
      where: {
        id: value,
      },
    });

    if (!resepObat) {
      throw new NotFoundException('Resep obat cannot be found!');
    }

    return value;
  }
}
