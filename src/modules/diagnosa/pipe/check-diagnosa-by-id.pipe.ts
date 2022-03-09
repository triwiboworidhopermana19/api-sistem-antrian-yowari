import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { DiagnosaService } from '../diagnosa.service';
import { IDiagnosaService } from '../interfaces';

@Injectable()
export class CheckDiagnosaByIdPipe implements PipeTransform {
  constructor(
    @Inject(DiagnosaService) private readonly diagnosaService: IDiagnosaService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const diagnosa = await this.diagnosaService.diagnosa({
      where: {
        id: value,
      },
    });

    if (!diagnosa) {
      throw new NotFoundException('Diagnosa cannot be found');
    }

    return value;
  }
}
