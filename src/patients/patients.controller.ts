import {
  Controller,
  Body,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { AuthGuard } from '@nestjs/passport';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Patient } from './entities/patient.entity';

import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Pacientes')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.RECEPTIONIST)
  @ApiOperation({ summary: 'Crear un nuevo paciente' })
  @ApiResponse({ status: 201, description: 'Nuevo paciente creado' })
  @ApiResponse({ status: 400, description: 'Datos invalidos' })
  createPatient(@Body() dto: CreatePatientDto, @Req() req): Promise<Patient> {
    return this.patientsService.createPatient(dto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener todos los pacientes' })
  @ApiResponse({ status: 200, description: 'Lista de pacientes:' })
  findAll(@Req() req): Promise<Patient[]> {
    return this.patientsService.findAll(req.user);
  }

  @Get(':id/clinical-record')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({
    summary:
      'Obtener expediente clinico consolidado con citas, consultas, recetas y facturacion',
  })
  @ApiParam({ name: 'id', description: 'Id del paciente' })
  getClinicalRecord(@Param('id') id: string, @Req() req) {
    return this.patientsService.getClinicalRecord(id, req.user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener un paciente por su id' })
  @ApiParam({ name: 'id', description: 'Id del paciente' })
  @ApiResponse({ status: 200, description: 'Paciente encontrado' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado' })
  findById(@Param('id') id: string, @Req() req): Promise<Patient> {
    return this.patientsService.findById(id, req.user);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Actualizar un paciente' })
  @ApiParam({ name: 'id', description: 'Id del paciente' })
  @ApiResponse({ status: 200, description: 'Paciente actualizado' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado' })
  updatePatient(
    @Param('id') id: string,
    @Body() dto: UpdatePatientDto,
    @Req() req,
  ): Promise<Patient> {
    return this.patientsService.updatePatient(id, dto, req.user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar un paciente' })
  @ApiParam({ name: 'id', description: 'Id del paciente' })
  @ApiResponse({ status: 200, description: 'Paciente eliminado' })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado' })
  deletePatient(@Param('id') id: string): Promise<{ message: string }> {
    return this.patientsService.deletePatient(id);
  }
}
