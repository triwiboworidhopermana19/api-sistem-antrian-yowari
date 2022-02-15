import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { PasienAnakService } from '../pasien-anak.service';
import { IPasienAnakService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckPasienAnakByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(PasienAnakService)
    private readonly pasienAnakService: IPasienAnakService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const pasienAnak = await this.pasienAnakService.pasienAnak({
      where: { id },
    });

    return pasienAnak ? true : false;
  }
}

export function CheckPasienAnakById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckPasienAnakByIdConstraint,
    });
  };
}
