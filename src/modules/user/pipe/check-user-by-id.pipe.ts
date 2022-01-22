import {
  ArgumentMetadata,
  Inject,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { IUserService } from '../interfaces';
import { UserService } from '../user.service';

@Injectable()
export class CheckUserByIdPipe implements PipeTransform {
  constructor(
    @Inject(UserService) private readonly userService: IUserService,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async transform(value: any, metadata: ArgumentMetadata) {
    const user = await this.userService.user({
      where: {
        id: value,
      },
    });

    if (!user) {
      throw new NotFoundException('User cannot be found!');
    }

    return value;
  }
}
