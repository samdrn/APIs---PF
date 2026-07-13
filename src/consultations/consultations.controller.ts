import {
  Body,
  Controller,
  Get,
  Param,
  Post,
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

import { ConsultationsService } from './consultations.service';

import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { Roles } from '../common/decorators/roles.decorator';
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
      @ApiResponse({ status: 400, description: 'Datos inválidos' })
      @ApiResponse({ status: 404, description: 'Médico, paciente o cita no encontrado' })
      create(@Body() dto: CreateConsultationDto): Promise<Consultation> {
        return this.consultationsService.create(dto);
      }

    @Get()
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Obtener todas las consultas creadas' })
    @ApiResponse({ status: 200, description: 'Lista de consultas' })
    findAll(): Promise<Consultation[]> {
      return this.consultationsService.findAll();
    }


    @Get(':id')
    @Roles(Role.ADMIN, Role.DOCTOR)
    @ApiOperation({ summary: 'Obtener una consulta por su id' })
    @ApiParam({ name: 'id', description: 'Id de la consulta' })
    @ApiResponse({ status: 200, description: 'consulta encontrada' })
    @ApiResponse({ status: 404, description: 'consulta no encontrada' })
    findById(@Param('id') id: string): Promise<Consultation> {
      return this.consultationsService.findById(id);
    }

    @Get('/patient/:id')
    @Roles(Role.DOCTOR, Role.ADMIN)
    @ApiOperation({summary: 'Obtener todas las consultas de un paciente'})
    @ApiParam({ name: 'id', description: 'Id de la consulta' })
    @ApiResponse({ status: 200, description: 'paciente encontrado' })
    @ApiResponse({ status: 404, description: 'paciente no encontrado' })
    getPatientHistory(@Param('id') id: string): Promise<Consultation[]> {
      return this.consultationsService.getPatientHistory(id);
    }
}