import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { RolesGuard } from '../common/guards/roles.guard';

import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { Consultation } from './entities/consultations.entity';

@ApiTags('Consultas')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Crear una nueva consulta' })
  @ApiResponse({ status: 201, description: 'Consulta creada' })
  @ApiResponse({
    status: 400,
    description: 'Datos invalidos o CIE-10 invalido',
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para crear esta consulta',
  })
  @ApiResponse({
    status: 404,
    description: 'Medico, paciente o cita no encontrado',
  })
  create(
    @Body() dto: CreateConsultationDto,
    @Req() req,
  ): Promise<Consultation> {
    return this.consultationsService.create(dto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener consultas segun permisos del rol' })
  @ApiResponse({ status: 200, description: 'Lista de consultas' })
  findAll(@Req() req): Promise<Consultation[]> {
    return this.consultationsService.findAll(req.user);
  }

  @Get('patient/:id')
  @Roles(Role.DOCTOR, Role.ADMIN)
  @ApiOperation({ summary: 'Obtener historial de consultas de un paciente' })
  @ApiParam({ name: 'id', description: 'Id del paciente' })
  @ApiResponse({ status: 200, description: 'Historial encontrado' })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para leer este historial',
  })
  @ApiResponse({ status: 404, description: 'Paciente no encontrado' })
  getPatientHistory(
    @Param('id') id: string,
    @Req() req,
  ): Promise<Consultation[]> {
    return this.consultationsService.getPatientHistory(id, req.user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener una consulta por su id' })
  @ApiParam({ name: 'id', description: 'Id de la consulta' })
  @ApiResponse({ status: 200, description: 'Consulta encontrada' })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para leer esta consulta',
  })
  @ApiResponse({ status: 404, description: 'Consulta no encontrada' })
  findById(@Param('id') id: string, @Req() req): Promise<Consultation> {
    return this.consultationsService.findById(id, req.user);
  }
}
