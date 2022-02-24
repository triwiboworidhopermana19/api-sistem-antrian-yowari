import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { DokterService } from '../dokter.service';
import { IDokterService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckDokterByIdConstraint implements ValidatorConstraintInterface {
  constructor(
    @Inject(DokterService) private readonly dokterService: IDokterService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const dokter = await this.dokterService.dokter({
      where: {
        id,
      },
    });

    return dokter ? true : false;
  }
}

export function CheckDokterById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckDokterByIdConstraint,
    });
  };
}
