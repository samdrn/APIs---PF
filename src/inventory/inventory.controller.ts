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
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { Medication } from './entities/medication.entity';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Inventario')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // =========================
  // MEDICAMENTOS
  // =========================

  @Post('medications')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.NURSE)
  @ApiOperation({ summary: 'Crear un medicamento' })
  @ApiResponse({
    status: 201,
    description: 'Medicamento creado',
    type: Medication,
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  createMedication(@Body() dto: CreateMedicationDto) {
    return this.inventoryService.createMedication(dto);
  }

  @Get('medications')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Listar medicamentos activos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de medicamentos',
    type: [Medication],
  })
  findAllMedications() {
    return this.inventoryService.findAllMedications();
  }

  @Get('medications/low-stock')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({
    summary: 'Listar medicamentos con stock bajo o igual al mínimo',
  })
  @ApiResponse({
    status: 200,
    description: 'Medicamentos con stock bajo',
    type: [Medication],
  })
  findLowStock() {
    return this.inventoryService.findLowStock();
  }

  @Get('medications/:id')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Obtener un medicamento por ID' })
  @ApiParam({ name: 'id', description: 'UUID del medicamento' })
  @ApiResponse({
    status: 200,
    description: 'Medicamento encontrado',
    type: Medication,
  })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  findOneMedication(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findOneMedication(id);
  }

  @Patch('medications/:id')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.NURSE)
  @ApiOperation({ summary: 'Actualizar un medicamento' })
  @ApiParam({ name: 'id', description: 'UUID del medicamento' })
  @ApiResponse({
    status: 200,
    description: 'Medicamento actualizado',
    type: Medication,
  })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  updateMedication(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMedicationDto,
  ) {
    return this.inventoryService.updateMedication(id, dto);
  }

  @Delete('medications/:id')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.NURSE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Desactivar un medicamento (soft delete)' })
  @ApiParam({ name: 'id', description: 'UUID del medicamento' })
  @ApiResponse({ status: 200, description: 'Medicamento desactivado' })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  removeMedication(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.removeMedication(id);
  }

  @Patch('medications/:id/adjust-stock')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.NURSE)
  @ApiOperation({ summary: 'Ajustar stock manualmente (inventario físico)' })
  @ApiParam({ name: 'id', description: 'UUID del medicamento' })
  @ApiResponse({
    status: 200,
    description: 'Stock ajustado y movimiento registrado',
    type: InventoryMovement,
  })
  @ApiResponse({
    status: 400,
    description: 'El stock nuevo es igual al actual',
  })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdjustStockDto,
  ) {
    return this.inventoryService.adjustStock(id, dto);
  }

  // =========================
  // MOVIMIENTOS
  // =========================

  @Post('movements')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.NURSE)
  @ApiOperation({ summary: 'Registrar movimiento de inventario (IN / OUT)' })
  @ApiResponse({
    status: 201,
    description: 'Movimiento registrado y stock actualizado',
    type: InventoryMovement,
  })
  @ApiResponse({
    status: 400,
    description: 'Stock insuficiente o datos inválidos',
  })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  createMovement(@Body() dto: CreateInventoryMovementDto) {
    return this.inventoryService.createMovement(dto);
  }

  @Get('movements')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Listar todos los movimientos de inventario' })
  @ApiResponse({
    status: 200,
    description: 'Historial de movimientos',
    type: [InventoryMovement],
  })
  findAllMovements() {
    return this.inventoryService.findAllMovements();
  }

  @Get('movements/medication/:medicationId')
  @Roles(Role.ADMIN, Role.RECEPTIONIST, Role.DOCTOR, Role.NURSE)
  @ApiOperation({ summary: 'Listar movimientos de un medicamento' })
  @ApiParam({ name: 'medicationId', description: 'UUID del medicamento' })
  @ApiResponse({
    status: 200,
    description: 'Movimientos del medicamento',
    type: [InventoryMovement],
  })
  @ApiResponse({ status: 404, description: 'Medicamento no encontrado' })
  findMovementsByMedication(
    @Param('medicationId', ParseUUIDPipe) medicationId: string,
  ) {
    return this.inventoryService.findMovementsByMedication(medicationId);
  }
}
