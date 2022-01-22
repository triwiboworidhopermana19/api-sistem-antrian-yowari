import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { CheckRoleByIdConstraint } from './decorators';

@Module({
  controllers: [RoleController],
  providers: [RoleService, CheckRoleByIdConstraint],
  exports: [RoleService, CheckRoleByIdConstraint],
})
export class RoleModule {}
