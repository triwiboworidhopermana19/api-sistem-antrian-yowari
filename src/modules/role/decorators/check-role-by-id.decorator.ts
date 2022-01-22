import { Inject, Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { RoleService } from '../role.service';
import { IRoleService } from '../interfaces';

@ValidatorConstraint({ async: true })
@Injectable()
export class CheckRoleByIdConstraint implements ValidatorConstraintInterface {
  constructor(
    @Inject(RoleService) private readonly roleService: IRoleService,
  ) {}

  async validate(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    validationArguments?: ValidationArguments,
  ): Promise<boolean> {
    const role = await this.roleService.role({ where: { id } });

    return role ? true : false;
  }
}

export function CheckRoleById(validationOptions?: ValidationOptions) {
  // eslint-disable-next-line @typescript-eslint/ban-types
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: CheckRoleByIdConstraint,
    });
  };
}
