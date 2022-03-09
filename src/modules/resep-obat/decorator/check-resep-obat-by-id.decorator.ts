import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { IResepObatService } from '../interfaces';
import { ResepObatService } from '../resep-obat.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckResepObatByIdConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(ResepObatService)
    private readonly resepObatService: IResepObatService,
  ) {}

  async validate(
    id: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const resepObat = await this.resepObatService.resepObat({
      where: {
        id,
      },
    });

    return resepObat ? true : false;
  }
}

export function CheckResepObatById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckResepObatByIdConstraint,
    });
  };
}
