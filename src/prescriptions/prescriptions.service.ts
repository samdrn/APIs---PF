import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { Role } from '../common/enums/role.enum';
import { Consultation } from '../consultations/entities/consultations.entity';
import { Medication } from '../inventory/entities/medication.entity';

import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { PrescriptionItem } from './entities/prescription-item.entity';
import { Prescription } from './entities/prescription.entity';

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

  async create(
    dto: CreatePrescriptionDto,
    user?: AuthenticatedUser,
  ): Promise<Prescription> {
    return this.dataSource.transaction(async (manager) => {
      const consultation = await manager.findOne(Consultation, {
        where: { id: dto.consultationId },
        relations: ['doctor', 'patient'],
      });

      if (!consultation) {
        throw new NotFoundException(
          `Consulta con id ${dto.consultationId} no encontrada`,
        );
      }

      if (user?.role === Role.DOCTOR && consultation.doctor.id !== user.sub) {
        throw new ForbiddenException(
          'El doctor solo puede crear recetas de sus propias consultas',
        );
      }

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

  async findAll(user?: AuthenticatedUser): Promise<Prescription[]> {
    if (user?.role === Role.DOCTOR) {
      return this.prescriptionRepository.find({
        where: { doctor: { id: user.sub }, isActive: true },
        order: { createdAt: 'DESC' },
      });
    }

    this.ensureAdminOrInternal(user);

    return this.prescriptionRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user?: AuthenticatedUser): Promise<Prescription> {
    const prescription = await this.prescriptionRepository.findOne({
      where: { id, isActive: true },
    });

    if (!prescription) {
      throw new NotFoundException(`Receta con id ${id} no encontrada`);
    }

    this.ensureCanReadPrescription(prescription, user);

    return prescription;
  }

  async findByPatient(
    patientId: string,
    user?: AuthenticatedUser,
  ): Promise<Prescription[]> {
    if (user?.role === Role.DOCTOR) {
      return this.prescriptionRepository.find({
        where: {
          patient: { id: patientId },
          doctor: { id: user.sub },
          isActive: true,
        },
        order: { createdAt: 'DESC' },
      });
    }

    this.ensureAdminOrInternal(user);

    return this.prescriptionRepository.find({
      where: {
        patient: { id: patientId },
        isActive: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findByConsultation(
    consultationId: string,
    user?: AuthenticatedUser,
  ): Promise<Prescription[]> {
    if (user?.role === Role.DOCTOR) {
      return this.prescriptionRepository.find({
        where: {
          consultation: { id: consultationId },
          doctor: { id: user.sub },
          isActive: true,
        },
        order: { createdAt: 'DESC' },
      });
    }

    this.ensureAdminOrInternal(user);

    return this.prescriptionRepository.find({
      where: {
        consultation: { id: consultationId },
        isActive: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    id: string,
    dto: UpdatePrescriptionDto,
    user?: AuthenticatedUser,
  ): Promise<Prescription> {
    const prescription = await this.findOne(id, user);

    if (dto.notes !== undefined) {
      prescription.notes = dto.notes;
    }

    return this.prescriptionRepository.save(prescription);
  }

  async remove(
    id: string,
    user?: AuthenticatedUser,
  ): Promise<{ message: string }> {
    const prescription = await this.findOne(id, user);

    prescription.isActive = false;
    await this.prescriptionRepository.save(prescription);

    return { message: 'Receta eliminada correctamente' };
  }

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
        skipped: 'No hay consultas. Ejecuta seed de consultations primero.',
      };
    }

    const medications = await this.medicationRepository.find({
      where: { isActive: true },
      take: 3,
    });

    if (medications.length < 1) {
      return {
        created: 0,
        skipped: 'No hay medicamentos. Ejecuta seedInventory() primero.',
      };
    }

    let created = 0;

    if (consultations[0] && medications[0]) {
      await this.create({
        consultationId: consultations[0].id,
        notes: 'Receta de prueba - control de sintomas generales',
        items: [
          {
            medicationId: medications[0].id,
            quantity: 10,
            dosage: '500mg',
            frequency: 'Cada 8 horas',
            durationDays: 5,
            instructions: 'Tomar despues de las comidas',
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

    if (consultations[1] && medications[2]) {
      await this.create({
        consultationId: consultations[1].id,
        notes: 'Receta de prueba - tratamiento complementario',
        items: [
          {
            medicationId: medications[2].id,
            quantity: 14,
            dosage: 'segun presentacion',
            frequency: 'Cada 24 horas',
            durationDays: 7,
            instructions: 'Tomar en ayunas',
          },
        ],
      });
      created++;
    } else if (consultations[0] && medications[2] && created === 1) {
      await this.create({
        consultationId: consultations[0].id,
        notes: 'Receta adicional de prueba',
        items: [
          {
            medicationId: medications[2].id,
            quantity: 7,
            dosage: 'segun presentacion',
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

  private ensureCanReadPrescription(
    prescription: Prescription,
    user?: AuthenticatedUser,
  ): void {
    if (!user || user.role === Role.ADMIN) {
      return;
    }

    if (user.role === Role.DOCTOR && prescription.doctor.id === user.sub) {
      return;
    }

    throw new ForbiddenException('No tiene acceso a esta receta');
  }

  private ensureAdminOrInternal(user?: AuthenticatedUser): void {
    if (!user || user.role === Role.ADMIN) {
      return;
    }

    throw new ForbiddenException('No tiene acceso a recetas clinicas');
  }
}
