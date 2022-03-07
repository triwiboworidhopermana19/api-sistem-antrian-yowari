import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { HasilPeriksaService } from '../hasil-periksa.service';
import { IHasilPeriksaService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckHasilPeriksaByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(HasilPeriksaService)
    private readonly hasilPeriksaService: IHasilPeriksaService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const hasilPeriksa = await this.hasilPeriksaService.hasilPeriksa({
      where: {
        id,
      },
    });

    return hasilPeriksa ? true : false;
  }
}

export function CheckHasilPeriksaById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckHasilPeriksaByIdConstraint,
    });
  };
}
