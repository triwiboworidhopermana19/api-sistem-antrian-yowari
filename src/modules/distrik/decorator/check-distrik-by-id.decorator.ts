import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { DistrikService } from '../distrik.service';
import { IDistrikService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckDistrikByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(DistrikService) private readonly distrikService: IDistrikService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const distrik = await this.distrikService.distrik({ where: { id } });

    return distrik ? true : false;
  }
}

export function CheckDistrikById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckDistrikByIdConstraint,
    });
  };
}
