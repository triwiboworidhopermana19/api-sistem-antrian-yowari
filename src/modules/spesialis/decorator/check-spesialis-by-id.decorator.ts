import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { SpesialisService } from '../spesialis.service';
import { ISpesialisService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckSpesialisByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(SpesialisService)
    private readonly spesialisService: ISpesialisService,
  ) {}

  async validate(
    value: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const specialist = await this.spesialisService.specialist({
      where: {
        id: value,
      },
    });

    return specialist ? true : false;
  }
}

export function CheckSpesialisById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckSpesialisByIdConstraint,
    });
  };
}
