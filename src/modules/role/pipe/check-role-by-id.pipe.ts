import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { RoleService } from '../role.service';
import { IRoleService } from '../interfaces';

@Injectable()
export class CheckRoleByIdPipe implements PipeTransform {
  constructor(
    @Inject(RoleService) private readonly roleService: IRoleService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: string, metadata: ArgumentMetadata) {
    const role = await this.roleService.role({
      where: {
        id: value,
      },
    });

    if (!role) {
      throw new NotFoundException('Role cannot be found!');
    }

    return value;
  }
}
