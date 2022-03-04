import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { IJadwalPeriksaService } from '../interfaces';
import { JadwalPeriksaService } from '../jadwal-periksa.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckJadwalPeriksaByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(JadwalPeriksaService)
    private readonly jadwalPeriksaService: IJadwalPeriksaService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const jadwalPeriksa = await this.jadwalPeriksaService.jadwalPeriksa({
      where: {
        id,
      },
    });

    return jadwalPeriksa ? true : false;
  }
}

export function CheckJadwalPeriksaById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckJadwalPeriksaByIdConstraint,
    });
  };
}
