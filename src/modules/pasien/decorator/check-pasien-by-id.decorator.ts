import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { PasienService } from '../pasien.service';
import { IPasienService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckPasienByIdConstraint implements ValidatorConstraintInterface {
  constructor(
    @Inject(PasienService) private readonly pasienService: IPasienService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const pasien = await this.pasienService.pasien({ where: { id } });

    return pasien ? true : false;
  }
}

export function CheckPasienById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckPasienByIdConstraint,
    });
  };
}
