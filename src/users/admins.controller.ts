import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateRoleUserDto } from './dto/create-role-user.dto';
import { UpdateRoleUserDto } from './dto/update-role-user.dto';
import { UsersService } from './users.service';

@ApiTags('Administradores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users/admins')
export class AdminsController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear administrador' })
  create(@Body() createUserDto: CreateRoleUserDto) {
    return this.usersService.createWithRole(createUserDto, Role.ADMIN);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener administradores' })
  findAll() {
    return this.usersService.findByRole(Role.ADMIN);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener administrador por ID' })
  @ApiParam({ name: 'id', description: 'ID del administrador' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOneByRole(id, Role.ADMIN);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar administrador' })
  @ApiParam({ name: 'id', description: 'ID del administrador' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateRoleUserDto) {
    return this.usersService.updateByRole(id, Role.ADMIN, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar administrador' })
  @ApiParam({ name: 'id', description: 'ID del administrador' })
  remove(@Param('id') id: string) {
    return this.usersService.removeByRole(id, Role.ADMIN);
  }
}
