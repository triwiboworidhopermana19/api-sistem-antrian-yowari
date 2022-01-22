import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { omitObject } from '../../common/functions';
import { CreateUserDto, UpdateUserDto, FindManyUserDto } from './dto';
import { CheckUserByIdPipe } from './pipe';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<Partial<User>> {
    const user = await this.userService.createUser({
      data: {
        username: createUserDto.username,
        password: createUserDto.password,
        status: createUserDto.status,
        role: {
          connect: {
            id: createUserDto.roleId,
          },
        },
      },
    });

    return omitObject(user, ['password']);
  }

  @Get(':id')
  async user(
    @Param('id', ParseUUIDPipe, CheckUserByIdPipe) id: string,
  ): Promise<Partial<User>> {
    const user = await this.userService.user({
      where: {
        id,
      },
    });

    return omitObject(user, ['password']);
  }

  @Get()
  async users(
    @Query() findManyUserDto: FindManyUserDto,
  ): Promise<Partial<User>[]> {
    const users = await this.userService.users({
      skip: findManyUserDto.skip,
      take: findManyUserDto.take,
      orderBy: findManyUserDto.order,
    });

    return users.map((user) => omitObject(user, ['password']));
  }

  @Patch(':id')
  async updateUser(
    @Param('id', ParseUUIDPipe, CheckUserByIdPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<Partial<User>> {
    const user = await this.userService.updateUser({
      data: {
        username: updateUserDto.username,
        password: updateUserDto.password,
        status: updateUserDto.status,
        role: updateUserDto.roleId
          ? {
              connect: {
                id: updateUserDto.roleId,
              },
            }
          : undefined,
      },
      where: {
        id,
      },
    });

    return omitObject(user, ['password']);
  }

  @Delete(':id')
  async deleteUser(
    @Param('id', ParseUUIDPipe, CheckUserByIdPipe) id: string,
  ): Promise<Partial<User>> {
    const user = await this.userService.deleteUser({
      where: {
        id,
      },
    });

    return omitObject(user, ['password']);
  }
}
