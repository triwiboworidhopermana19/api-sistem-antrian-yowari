import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { RoleService } from '.';
import { CreateRoleDto, FindManyRoleDto, UpdateRoleDto } from './dto';
import { IRoleService } from './interfaces';
import { CheckRoleByIdPipe } from './pipe';

@Controller('role')
export class RoleController {
  constructor(
    @Inject(RoleService) private readonly roleService: IRoleService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRole(@Body() cretaeRoleDto: CreateRoleDto): Promise<Role> {
    return await this.roleService.createRole({
      data: {
        ...cretaeRoleDto,
      },
    });
  }

  @Get(':id')
  async role(
    @Param('id', ParseUUIDPipe, CheckRoleByIdPipe) id: string,
  ): Promise<Role> {
    return await this.roleService.role({
      where: {
        id,
      },
    });
  }

  @Get()
  async roles(@Query() findManyRoleDto: FindManyRoleDto): Promise<Role[]> {
    const { skip, take, order } = findManyRoleDto;
    return await this.roleService.roles({
      skip,
      take,
      orderBy: order,
    });
  }

  @Patch(':id')
  async updateRole(
    @Param('id', ParseUUIDPipe, CheckRoleByIdPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<Role> {
    return await this.roleService.updateRole({
      data: {
        ...updateRoleDto,
      },
      where: {
        id,
      },
    });
  }

  @Delete(':id')
  async deleteRole(
    @Param('id', ParseUUIDPipe, CheckRoleByIdPipe) id: string,
  ): Promise<Role> {
    return await this.roleService.deleteRole({
      where: {
        id,
      },
    });
  }
}
