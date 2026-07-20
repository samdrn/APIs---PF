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

@ApiTags('Doctores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users/doctors')
export class DoctorsController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear doctor' })
  create(@Body() createUserDto: CreateRoleUserDto) {
    return this.usersService.createWithRole(createUserDto, Role.DOCTOR);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener doctores' })
  findAll() {
    return this.usersService.findByRole(Role.DOCTOR);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener doctor por ID' })
  @ApiParam({ name: 'id', description: 'ID del doctor' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOneByRole(id, Role.DOCTOR);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar doctor' })
  @ApiParam({ name: 'id', description: 'ID del doctor' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateRoleUserDto) {
    return this.usersService.updateByRole(id, Role.DOCTOR, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar doctor' })
  @ApiParam({ name: 'id', description: 'ID del doctor' })
  remove(@Param('id') id: string) {
    return this.usersService.removeByRole(id, Role.DOCTOR);
  }
}
