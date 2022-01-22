import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { CheckUserByIdConstraint } from './decorator';

@Module({
  controllers: [UserController],
  providers: [UserService, CheckUserByIdConstraint],
  exports: [UserService, CheckUserByIdConstraint],
})
export class UserModule {}
