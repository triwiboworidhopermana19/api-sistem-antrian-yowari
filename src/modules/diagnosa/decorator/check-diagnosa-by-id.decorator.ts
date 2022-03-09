import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { DiagnosaService } from '../diagnosa.service';
import { IDiagnosaService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckDiagnosaByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(DiagnosaService) private readonly diagnosaService: IDiagnosaService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const diagnosa = await this.diagnosaService.diagnosa({
      where: {
        id,
      },
    });

    return diagnosa ? true : false;
  }
}

export function CheckDiagnosaById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckDiagnosaByIdConstraint,
    });
  };
}
