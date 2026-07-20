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

@ApiTags('Enfermeros')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users/nurses')
export class NursesController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear enfermero' })
  create(@Body() createUserDto: CreateRoleUserDto) {
    return this.usersService.createWithRole(createUserDto, Role.NURSE);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener enfermeros' })
  findAll() {
    return this.usersService.findByRole(Role.NURSE);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener enfermero por ID' })
  @ApiParam({ name: 'id', description: 'ID del enfermero' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOneByRole(id, Role.NURSE);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar enfermero' })
  @ApiParam({ name: 'id', description: 'ID del enfermero' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateRoleUserDto) {
    return this.usersService.updateByRole(id, Role.NURSE, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar enfermero' })
  @ApiParam({ name: 'id', description: 'ID del enfermero' })
  remove(@Param('id') id: string) {
    return this.usersService.removeByRole(id, Role.NURSE);
  }
}
