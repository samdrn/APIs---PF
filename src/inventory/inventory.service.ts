import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Medication } from './entities/medication.entity';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { MovementType } from './enums/movement-type.enum';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Medication)
    private readonly medicationRepository: Repository<Medication>,

    @InjectRepository(InventoryMovement)
    private readonly movementRepository: Repository<InventoryMovement>,

    private readonly dataSource: DataSource,
  ) {}

  // =========================
  // MEDICAMENTOS
  // =========================

  async createMedication(dto: CreateMedicationDto): Promise<Medication> {
    const medication = this.medicationRepository.create({
      name: dto.name,
      activeIngredient: dto.activeIngredient,
      description: dto.description,
      unit: dto.unit ?? 'unidades',
      currentStock: dto.currentStock ?? 0,
      minStock: dto.minStock ?? 10,
      isActive: dto.isActive ?? true,
    });

    return this.medicationRepository.save(medication);
  }

  async findAllMedications(): Promise<Medication[]> {
    return this.medicationRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOneMedication(id: string): Promise<Medication> {
    const medication = await this.medicationRepository.findOne({
      where: { id, isActive: true },
    });

    if (!medication) {
      throw new NotFoundException(`Medicamento con id ${id} no encontrado`);
    }

    return medication;
  }

  async updateMedication(
    id: string,
    dto: UpdateMedicationDto,
  ): Promise<Medication> {
    const medication = await this.findOneMedication(id);
    Object.assign(medication, dto);
    return this.medicationRepository.save(medication);
  }

  async removeMedication(id: string): Promise<{ message: string }> {
    const medication = await this.findOneMedication(id);
    medication.isActive = false;
    await this.medicationRepository.save(medication);
    return { message: 'Medicamento desactivado correctamente' };
  }

  async findLowStock(): Promise<Medication[]> {
    return this.medicationRepository
      .createQueryBuilder('medication')
      .where('medication.isActive = :active', { active: true })
      .andWhere('medication.currentStock <= medication.minStock')
      .orderBy('medication.currentStock', 'ASC')
      .getMany();
  }

  // =========================
  // MOVIMIENTOS DE INVENTARIO
  // =========================

  /**
   * Registrar entrada o salida de stock
   * - Valida existencia del medicamento
   * - Si es OUT, valida que haya stock suficiente
   * - Actualiza currentStock
   * - Guarda el movimiento con stockAfter
   */
  async createMovement(
    dto: CreateInventoryMovementDto,
  ): Promise<InventoryMovement> {
    return this.dataSource.transaction(async (manager) => {
      const medication = await manager.findOne(Medication, {
        where: { id: dto.medicationId, isActive: true },
      });

      if (!medication) {
        throw new NotFoundException(
          `Medicamento con id ${dto.medicationId} no encontrado o inactivo`,
        );
      }

      if (dto.type === MovementType.OUT) {
        if (medication.currentStock < dto.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para "${medication.name}". Disponible: ${medication.currentStock}, solicitado: ${dto.quantity}`,
          );
        }
        medication.currentStock -= dto.quantity;
      } else {
        // IN
        medication.currentStock += dto.quantity;
      }

      await manager.save(Medication, medication);

      const movement = manager.create(InventoryMovement, {
        medication,
        type: dto.type,
        quantity: dto.quantity,
        stockAfter: medication.currentStock,
        reason: dto.reason,
        referenceId: dto.referenceId,
      });

      return manager.save(InventoryMovement, movement);
    });
  }

  async findAllMovements(): Promise<InventoryMovement[]> {
    return this.movementRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findMovementsByMedication(
    medicationId: string,
  ): Promise<InventoryMovement[]> {
    await this.findOneMedication(medicationId); // valida que exista

    return this.movementRepository.find({
      where: { medication: { id: medicationId } },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Ajuste manual de stock (inventario físico)
   * Crea un movimiento IN o OUT según la diferencia
   */
  async adjustStock(
    medicationId: string,
    dto: AdjustStockDto,
  ): Promise<InventoryMovement> {
    return this.dataSource.transaction(async (manager) => {
      const medication = await manager.findOne(Medication, {
        where: { id: medicationId, isActive: true },
      });

      if (!medication) {
        throw new NotFoundException(
          `Medicamento con id ${medicationId} no encontrado`,
        );
      }

      const difference = dto.newStock - medication.currentStock;

      if (difference === 0) {
        throw new BadRequestException(
          'El nuevo stock es igual al stock actual. No hay ajuste que realizar.',
        );
      }

      const type = difference > 0 ? MovementType.IN : MovementType.OUT;
      const quantity = Math.abs(difference);

      medication.currentStock = dto.newStock;
      await manager.save(Medication, medication);

      const movement = manager.create(InventoryMovement, {
        medication,
        type,
        quantity,
        stockAfter: medication.currentStock,
        reason: dto.reason ?? 'Ajuste de inventario',
      });

      return manager.save(InventoryMovement, movement);
    });
  }

  /**
   * Método usado internamente / seed (opcional)
   * Prescriptions ya descuenta stock al crear receta.
   * Este método deja listo el seed.
   */
  async seedInventory(): Promise<{ medications: number; movements: number }> {
    const existing = await this.medicationRepository.count();
    if (existing > 0) {
      return { medications: existing, movements: 0 };
    }

    const medicationsData = [
      {
        name: 'Paracetamol 500mg',
        activeIngredient: 'Paracetamol',
        description: 'Analgésico y antipirético',
        unit: 'tabletas',
        currentStock: 0,
        minStock: 20,
      },
      {
        name: 'Ibuprofeno 400mg',
        activeIngredient: 'Ibuprofeno',
        description: 'Antiinflamatorio no esteroideo',
        unit: 'tabletas',
        currentStock: 0,
        minStock: 15,
      },
      {
        name: 'Amoxicilina 500mg',
        activeIngredient: 'Amoxicilina',
        description: 'Antibiótico de amplio espectro',
        unit: 'cápsulas',
        currentStock: 0,
        minStock: 10,
      },
      {
        name: 'Loratadina 10mg',
        activeIngredient: 'Loratadina',
        description: 'Antihistamínico',
        unit: 'tabletas',
        currentStock: 0,
        minStock: 10,
      },
      {
        name: 'Omeprazol 20mg',
        activeIngredient: 'Omeprazol',
        description: 'Inhibidor de la bomba de protones',
        unit: 'cápsulas',
        currentStock: 0,
        minStock: 10,
      },
    ];

    let movementsCreated = 0;

    for (const data of medicationsData) {
      const medication = await this.createMedication({
        ...data,
        isActive: true,
      });

      // Entrada inicial de stock
      await this.createMovement({
        medicationId: medication.id,
        type: MovementType.IN,
        quantity: 100,
        reason: 'Stock inicial - seed',
      });
      movementsCreated++;
    }

    return {
      medications: medicationsData.length,
      movements: movementsCreated,
    };
  }
}
