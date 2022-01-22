import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { IUserService } from '../interfaces';
import { UserService } from '../user.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckUserByIdConstraint implements ValidatorConstraintInterface {
  constructor(
    @Inject(UserService) private readonly userService: IUserService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const user = await this.userService.user({ where: { id } });

    return user ? true : false;
  }
}

export function CheckUserById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckUserByIdConstraint,
    });
  };
}
