import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { PoliklinikService } from '../poliklinik.service';
import { IPoliklinikService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckPoliklinikByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(PoliklinikService)
    private readonly poliklinikService: IPoliklinikService,
  ) {}

  async validate(
    value: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const specialist = await this.poliklinikService.poliklinik({
      where: {
        id: value,
      },
    });

    return specialist ? true : false;
  }
}

export function CheckPoliklinikById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckPoliklinikByIdConstraint,
    });
  };
}
