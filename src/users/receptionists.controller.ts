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

@ApiTags('Recepcionistas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users/receptionists')
export class ReceptionistsController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear recepcionista' })
  create(@Body() createUserDto: CreateRoleUserDto) {
    return this.usersService.createWithRole(createUserDto, Role.RECEPTIONIST);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener recepcionistas' })
  findAll() {
    return this.usersService.findByRole(Role.RECEPTIONIST);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener recepcionista por ID' })
  @ApiParam({ name: 'id', description: 'ID del recepcionista' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOneByRole(id, Role.RECEPTIONIST);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar recepcionista' })
  @ApiParam({ name: 'id', description: 'ID del recepcionista' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateRoleUserDto) {
    return this.usersService.updateByRole(id, Role.RECEPTIONIST, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar recepcionista' })
  @ApiParam({ name: 'id', description: 'ID del recepcionista' })
  remove(@Param('id') id: string) {
    return this.usersService.removeByRole(id, Role.RECEPTIONIST);
  }
}
