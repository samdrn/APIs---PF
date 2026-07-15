import { Controller, Body, Delete, Get, Param, Post, Put, Req, UseGuards, Patch } from '@nestjs/common';
import { BillingService } from './billing.service';
import { AuthGuard } from '@nestjs/passport'

import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CreateBillingDto } from './dto/create-billing.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';
import { Billing } from './entities/billing.entity';

import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { Roles } from '../common/decorators/roles.decorator';



@ApiTags('Billing')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('Billing')
export class BillingController {
    constructor(private readonly billingService: BillingService) {}

    @Post()
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Crear una factura' })
    @ApiResponse({ status: 201, description: 'Factura creada' })
    @ApiResponse({ status: 400, description: 'Datos invalidos' })
    @ApiResponse({ status: 404, description: 'Consulta no encontrada' })
    createBilling(@Body() dto: CreateBillingDto): Promise<Billing> {
        return this.billingService.create(dto);
    }

    @Get()
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Obtener todas las facturas' })
    @ApiResponse({ status: 200, description: 'Lista de facturas:' })
    findAll(): Promise<Billing[]> {
        return this.billingService.findAll();
    }

    @Get(':id')
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Obtener una factura por su id' })
    @ApiParam({ name: 'id', description: 'Uuid de la factura' })
    @ApiResponse({ status: 200, description: 'Factura encontrada' })
    @ApiResponse({ status: 404, description: 'Factura no encontrada' })
    findById(@Param('id') id: string): Promise<Billing> {
        return this.billingService.findById(id);
    }

    @Get('consultation/:consultationId')
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Obtener una factura por su consulta' })
    @ApiParam({ name: 'consultationId', description: 'Uuid de la consulta' })
    @ApiResponse({ status: 200, description: 'Factura encontrada' })
    @ApiResponse({ status: 404, description: 'Factura no encontrada' })
    findByConsultation(@Param('consultationId') consultationId: string): Promise<Billing> {
        return this.billingService.findByConsultation(consultationId);
    }

    @Patch(':id')
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Actualizar una factura' })
    @ApiParam({ name: 'id', description: 'Uuid de la factura' })
    @ApiResponse({ status: 200, description: 'Factura actualizada' })
    @ApiResponse({ status: 404, description: 'Factura no encontrada' })
    updateBilling(@Param('id') id: string, @Body() dto: UpdateBillingDto): Promise<Billing> {
        return this.billingService.update(id, dto);
    }

    @Delete(':id')
    @Roles(Role.ADMIN, Role.RECEPTIONIST)
    @ApiOperation({ summary: 'Cancelar una factura' })
    @ApiParam({ name: 'id', description: 'Uuid de la factura' })
    @ApiResponse({ status: 200, description: 'Factura cancelada' })
    @ApiResponse({ status: 404, description: 'Factura no encontrada' })
    cancelBilling(@Param('id') id: string): Promise<{ message: string }> {
        return this.billingService.cancel(id);
    }
}
    

