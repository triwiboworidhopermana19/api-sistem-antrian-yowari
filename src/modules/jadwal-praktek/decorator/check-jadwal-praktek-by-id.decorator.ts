import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { IJadwalPraktekService } from '../interfaces';
import { JadwalPraktekService } from '../jadwal-praktek.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckJadwalPraktekByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(JadwalPraktekService)
    private readonly jadwalPraktekService: IJadwalPraktekService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const jadwalPraktek = await this.jadwalPraktekService.jadwalPraktek({
      where: {
        id,
      },
    });

    return jadwalPraktek ? true : false;
  }
}

export function CheckJadwalPraktekById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckJadwalPraktekByIdConstraint,
    });
  };
}
