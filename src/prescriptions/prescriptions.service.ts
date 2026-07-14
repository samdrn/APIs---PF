import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionItem } from './entities/prescription-item.entity';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { Consultation } from '../consultations/entities/consultations.entity';
import { Medication } from '../inventory/entities/medication.entity';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription)
    private readonly prescriptionRepository: Repository<Prescription>,

    @InjectRepository(PrescriptionItem)
    private readonly prescriptionItemRepository: Repository<PrescriptionItem>,

    @InjectRepository(Consultation)
    private readonly consultationRepository: Repository<Consultation>,

    @InjectRepository(Medication)
    private readonly medicationRepository: Repository<Medication>,

    private readonly dataSource: DataSource,
  ) {}

  /**
   * Crear una receta médica
   * - Valida que exista la consulta
   * - Obtiene doctor y patient desde la consulta
   * - Valida existencia y stock de cada medicamento
   * - Descuenta stock automáticamente
   * - Crea la receta + items en una transacción
   */
  async create(dto: CreatePrescriptionDto): Promise<Prescription> {
    return this.dataSource.transaction(async (manager) => {
      // 1. Validar consulta
      const consultation = await manager.findOne(Consultation, {
        where: { id: dto.consultationId },
        relations: ['doctor', 'patient'],
      });

      if (!consultation) {
        throw new NotFoundException(
          `Consulta con id ${dto.consultationId} no encontrada`,
        );
      }

      // 2. Validar medicamentos y stock
      const itemsToCreate: Partial<PrescriptionItem>[] = [];

      for (const itemDto of dto.items) {
        const medication = await manager.findOne(Medication, {
          where: { id: itemDto.medicationId, isActive: true },
        });

        if (!medication) {
          throw new NotFoundException(
            `Medicamento con id ${itemDto.medicationId} no encontrado o inactivo`,
          );
        }

        if (medication.currentStock < itemDto.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para "${medication.name}". Disponible: ${medication.currentStock}, solicitado: ${itemDto.quantity}`,
          );
        }

        // Descontar stock
        medication.currentStock -= itemDto.quantity;
        await manager.save(Medication, medication);

        itemsToCreate.push({
          medication,
          quantity: itemDto.quantity,
          dosage: itemDto.dosage,
          frequency: itemDto.frequency,
          durationDays: itemDto.durationDays,
          instructions: itemDto.instructions,
        });
      }

      // 3. Crear la receta
      const prescription = manager.create(Prescription, {
        consultation,
        doctor: consultation.doctor,
        patient: consultation.patient,
        notes: dto.notes,
        isActive: true,
        items: itemsToCreate as PrescriptionItem[],
      });

      return manager.save(Prescription, prescription);
    });
  }

  /**
   * Listar todas las recetas activas
   */
  async findAll(): Promise<Prescription[]> {
    return this.prescriptionRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Buscar una receta por ID
   */
  async findOne(id: string): Promise<Prescription> {
    const prescription = await this.prescriptionRepository.findOne({
      where: { id, isActive: true },
    });

    if (!prescription) {
      throw new NotFoundException(`Receta con id ${id} no encontrada`);
    }

    return prescription;
  }

  /**
   * Recetas de un paciente
   */
  async findByPatient(patientId: string): Promise<Prescription[]> {
    return this.prescriptionRepository.find({
      where: {
        patient: { id: patientId },
        isActive: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Recetas de una consulta
   */
  async findByConsultation(consultationId: string): Promise<Prescription[]> {
    return this.prescriptionRepository.find({
      where: {
        consultation: { id: consultationId },
        isActive: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Actualizar notas de una receta
   * (Los items no se editan por seguridad; se cancela y se crea otra si es necesario)
   */
  async update(
    id: string,
    dto: UpdatePrescriptionDto,
  ): Promise<Prescription> {
    const prescription = await this.findOne(id);

    if (dto.notes !== undefined) {
      prescription.notes = dto.notes;
    }

    // No permitimos cambiar consultationId ni items por este endpoint
    // para evitar inconsistencias de inventario

    return this.prescriptionRepository.save(prescription);
  }

  /**
   * Soft delete de una receta
   * Nota: no se devuelve el stock automáticamente (se puede mejorar después con Inventory)
   */
  async remove(id: string): Promise<{ message: string }> {
    const prescription = await this.findOne(id);

    prescription.isActive = false;
    await this.prescriptionRepository.save(prescription);

    return { message: 'Receta eliminada correctamente' };
  }

  /**
   * Seed básico (se completará en el paso de seeds)
   */
  async seedPrescriptions(): Promise<{ created: number; skipped: string }> {
    const existing = await this.prescriptionRepository.count({
      where: { isActive: true },
    });

    if (existing > 0) {
      return {
        created: existing,
        skipped: 'Ya existen recetas, seed de prescriptions omitido',
      };
    }

    const consultations = await this.consultationRepository.find({
      relations: ['doctor', 'patient'],
      take: 2,
    });

    if (consultations.length === 0) {
      return {
        created: 0,
        skipped:
          'No hay consultas. Ejecuta seed de consultations primero.',
      };
    }

    const medications = await this.medicationRepository.find({
      where: { isActive: true },
      take: 3,
    });

    if (medications.length < 1) {
      return {
        created: 0,
        skipped:
          'No hay medicamentos. Ejecuta seedInventory() primero.',
      };
    }

    let created = 0;

    // Receta 1
    if (consultations[0] && medications[0]) {
      await this.create({
        consultationId: consultations[0].id,
        notes: 'Receta de prueba - control de síntomas generales',
        items: [
          {
            medicationId: medications[0].id,
            quantity: 10,
            dosage: '500mg',
            frequency: 'Cada 8 horas',
            durationDays: 5,
            instructions: 'Tomar después de las comidas',
          },
          ...(medications[1]
            ? [
                {
                  medicationId: medications[1].id,
                  quantity: 8,
                  dosage: '400mg',
                  frequency: 'Cada 12 horas',
                  durationDays: 4,
                  instructions: 'No exceder la dosis recomendada',
                },
              ]
            : []),
        ],
      });
      created++;
    }

    // Receta 2 (si hay segunda consulta y más medicamentos)
    if (consultations[1] && medications[2]) {
      await this.create({
        consultationId: consultations[1].id,
        notes: 'Receta de prueba - tratamiento complementario',
        items: [
          {
            medicationId: medications[2].id,
            quantity: 14,
            dosage: 'según presentación',
            frequency: 'Cada 24 horas',
            durationDays: 7,
            instructions: 'Tomar en ayunas',
          },
        ],
      });
      created++;
    } else if (consultations[0] && medications[2] && created === 1) {
      // Fallback: segunda receta sobre la misma consulta si solo hay 1 consulta
      await this.create({
        consultationId: consultations[0].id,
        notes: 'Receta adicional de prueba',
        items: [
          {
            medicationId: medications[2].id,
            quantity: 7,
            dosage: 'según presentación',
            frequency: 'Cada 24 horas',
            durationDays: 7,
            instructions: 'Completar el tratamiento',
          },
        ],
      });
      created++;
    }

    return {
      created,
      skipped: created > 0 ? 'OK' : 'No se pudo crear ninguna receta',
    };
  }
}