import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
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

import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Citas')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.RECEPTIONIST)
  @ApiOperation({ summary: 'Agendar una nueva cita' })
  @ApiResponse({ status: 201, description: 'Cita agendada' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Médico o paciente no encontrado' })
  @ApiResponse({ status: 409, description: 'El médico no está disponible en ese horario' })
  create(@Body() dto: CreateAppointmentDto): Promise<Appointment> {
    return this.appointmentsService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Obtener el calendario de citas' })
  @ApiResponse({ status: 200, description: 'Lista de citas' })
  findAll(): Promise<Appointment[]> {
    return this.appointmentsService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Obtener una cita por su id' })
  @ApiParam({ name: 'id', description: 'Id de la cita' })
  @ApiResponse({ status: 200, description: 'Cita encontrada' })
  @ApiResponse({ status: 404, description: 'Cita no encontrada' })
  findById(@Param('id') id: string): Promise<Appointment> {
    return this.appointmentsService.findById(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.RECEPTIONIST)
  @ApiOperation({ summary: 'Reprogramar o actualizar una cita' })
  @ApiParam({ name: 'id', description: 'Id de la cita' })
  @ApiResponse({ status: 200, description: 'Cita actualizada' })
  @ApiResponse({ status: 400, description: 'La cita no se puede modificar' })
  @ApiResponse({ status: 409, description: 'El médico no está disponible en ese horario' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
  ): Promise<Appointment> {
    return this.appointmentsService.update(id, dto);
  }

  @Patch(':id/confirm')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
  @ApiOperation({ summary: 'Confirmar una cita' })
  @ApiParam({ name: 'id', description: 'Id de la cita' })
  @ApiResponse({ status: 200, description: 'Cita confirmada' })
  @ApiResponse({ status: 400, description: 'La cita no se puede confirmar' })
  confirm(@Param('id') id: string): Promise<Appointment> {
    return this.appointmentsService.confirm(id);
  }

  @Patch(':id/cancel')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR)
  @ApiOperation({ summary: 'Cancelar una cita' })
  @ApiParam({ name: 'id', description: 'Id de la cita' })
  @ApiResponse({ status: 200, description: 'Cita cancelada' })
  @ApiResponse({ status: 400, description: 'La cita no se puede cancelar' })
  cancel(@Param('id') id: string): Promise<Appointment> {
    return this.appointmentsService.cancel(id);
  }

  @Patch(':id/complete')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Marcar una cita como completada' })
  @ApiParam({ name: 'id', description: 'Id de la cita' })
  @ApiResponse({ status: 200, description: 'Cita completada' })
  @ApiResponse({ status: 400, description: 'La cita no se puede completar' })
  complete(@Param('id') id: string): Promise<Appointment> {
    return this.appointmentsService.complete(id);
  }
}
