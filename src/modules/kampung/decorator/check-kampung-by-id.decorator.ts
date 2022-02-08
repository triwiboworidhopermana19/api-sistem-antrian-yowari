import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { KampungService } from '../kampung.service';
import { IKampungService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckKampungByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(KampungService) private readonly kampungService: IKampungService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const kampung = await this.kampungService.kampung({ where: { id } });

    return kampung ? true : false;
  }
}

export function CheckKampungById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckKampungByIdConstraint,
    });
  };
}
