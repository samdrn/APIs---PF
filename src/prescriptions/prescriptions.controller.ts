import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { Prescription } from './entities/prescription.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Recetas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Crear una receta médica' })
  @ApiResponse({
    status: 201,
    description: 'Receta creada correctamente',
    type: Prescription,
  })
  @ApiResponse({
    status: 400,
    description: 'Stock insuficiente o datos inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Consulta o medicamento no encontrado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para crear esta receta',
  })
  create(@Body() createPrescriptionDto: CreatePrescriptionDto, @Req() req) {
    return this.prescriptionsService.create(createPrescriptionDto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Listar recetas activas segun permisos del rol' })
  @ApiResponse({
    status: 200,
    description: 'Lista de recetas',
    type: [Prescription],
  })
  @ApiResponse({ status: 403, description: 'Sin permiso para leer recetas' })
  findAll(@Req() req) {
    return this.prescriptionsService.findAll(req.user);
  }

  @Get('patient/:patientId')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener recetas de un paciente' })
  @ApiParam({ name: 'patientId', description: 'UUID del paciente' })
  @ApiResponse({
    status: 200,
    description: 'Recetas del paciente',
    type: [Prescription],
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para leer recetas de este paciente',
  })
  findByPatient(
    @Param('patientId', ParseUUIDPipe) patientId: string,
    @Req() req,
  ) {
    return this.prescriptionsService.findByPatient(patientId, req.user);
  }

  @Get('consultation/:consultationId')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener recetas de una consulta' })
  @ApiParam({ name: 'consultationId', description: 'UUID de la consulta' })
  @ApiResponse({
    status: 200,
    description: 'Recetas de la consulta',
    type: [Prescription],
  })
  findByConsultation(
    @Param('consultationId', ParseUUIDPipe) consultationId: string,
    @Req() req,
  ) {
    return this.prescriptionsService.findByConsultation(
      consultationId,
      req.user,
    );
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Obtener una receta por ID' })
  @ApiParam({ name: 'id', description: 'UUID de la receta' })
  @ApiResponse({
    status: 200,
    description: 'Receta encontrada',
    type: Prescription,
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para leer esta receta',
  })
  @ApiResponse({ status: 404, description: 'Receta no encontrada' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req) {
    return this.prescriptionsService.findOne(id, req.user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Actualizar notas de una receta' })
  @ApiParam({ name: 'id', description: 'UUID de la receta' })
  @ApiResponse({
    status: 200,
    description: 'Receta actualizada',
    type: Prescription,
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para actualizar esta receta',
  })
  @ApiResponse({ status: 404, description: 'Receta no encontrada' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePrescriptionDto: UpdatePrescriptionDto,
    @Req() req,
  ) {
    return this.prescriptionsService.update(
      id,
      updatePrescriptionDto,
      req.user,
    );
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.DOCTOR)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar (soft delete) una receta' })
  @ApiParam({ name: 'id', description: 'UUID de la receta' })
  @ApiResponse({
    status: 200,
    description: 'Receta eliminada correctamente',
  })
  @ApiResponse({
    status: 403,
    description: 'Sin permiso para eliminar esta receta',
  })
  @ApiResponse({ status: 404, description: 'Receta no encontrada' })
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req) {
    return this.prescriptionsService.remove(id, req.user);
  }
}
