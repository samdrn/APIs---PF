import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Billing, BillingStatus } from './entities/billing.entity';

import { Consultation } from '../consultations/entities/consultations.entity';

import { CreateBillingDto } from './dto/create-billing.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';


const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class BillingService {

    constructor(
        @InjectRepository(Billing)
        private readonly billingRepository: Repository<Billing>,
        @InjectRepository(Consultation)
        private readonly consultationRepository: Repository<Consultation>
    ) { }

    async create(dto: CreateBillingDto): Promise<Billing> {
        const consultation = await this.consultationRepository.findOne({
            where: { id: dto.consultationId },
        });

        if (!consultation) {
            throw new NotFoundException(`Consulta #${dto.consultationId} no encontrada`);
        }

        const existing = await this.billingRepository.findOne({
            where: { consultation: { id: dto.consultationId } },
        });

        if (existing) {
            throw new BadRequestException('Ya existe una factura para esta consulta');
        }

        const billing = this.billingRepository.create({
            amount: dto.amount,
            paymentType: dto.paymentType,
            notes: dto.notes,
            status: BillingStatus.PENDING,
            consultation,
        });

        return this.billingRepository.save(billing);
    }

    async findAll(): Promise<Billing[]> {
        return this.billingRepository.find({
            order: { createdAt: 'DESC' },
        });
    }

    async findById(id: string): Promise<Billing> {
        if (!UUID_REGEX.test(id)) {
            throw new BadRequestException(`El ID "${id}" no es un UUID válido`);
        }

        const billing = await this.billingRepository.findOne({ where: { id } });

        if (!billing) {
            throw new NotFoundException(`No se ha encontrado la factura con ID "${id}"`);
        }

        return billing;
    }

    async findByConsultation(consultationId: string): Promise<Billing> {
        const billing = await this.billingRepository.findOne({
            where: { consultation: { id: consultationId } },
        });
        if (!billing) throw new NotFoundException(`No existe factura para la consulta #${consultationId}`);
        return billing;
    }

    async update(id: string, dto: UpdateBillingDto): Promise<Billing> {
        const billing = await this.findById(id);

        if (billing.status === BillingStatus.CANCELLED) {
            throw new ConflictException(`No se puede modificar la factura #${id} porque ya fue cancelada`);
        }

        if (dto.paymentType) billing.paymentType = dto.paymentType;
        if (dto.status) billing.status = dto.status;

        return this.billingRepository.save(billing);
    }

    async cancel(id: string): Promise<{ message: string }> {
    const billing = await this.findById(id);

    if (billing.status === BillingStatus.PAID) {
      throw new BadRequestException('No se puede cancelar una factura ya pagada');
    }

    billing.status = BillingStatus.CANCELLED;
    await this.billingRepository.save(billing);

    return { message: `Factura cancelada correctamente` };
  }
}
