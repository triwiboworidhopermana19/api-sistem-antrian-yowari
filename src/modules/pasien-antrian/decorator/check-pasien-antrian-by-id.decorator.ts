import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { IPasienAntrianService } from '../interfaces';
import { PasienAntrianService } from '../pasien-antrian.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckPasienAntrianByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(PasienAntrianService)
    private readonly pasienAntrianService: IPasienAntrianService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const pasienAntrian = await this.pasienAntrianService.pasienAntrian({
      where: {
        id,
      },
    });

    return pasienAntrian ? true : false;
  }
}

export function CheckPasienAntrianById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckPasienAntrianByIdConstraint,
    });
  };
}
