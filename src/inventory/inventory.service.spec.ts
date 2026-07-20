import { BadRequestException, NotFoundException } from '@nestjs/common';

import { InventoryService } from './inventory.service';
import { MovementType } from './enums/movement-type.enum';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { Medication } from './entities/medication.entity';

describe('InventoryService', () => {
  const medication = {
    id: 'medication-id',
    name: 'Paracetamol',
    currentStock: 10,
    minStock: 5,
    isActive: true,
  } as Medication;

  const movement = {
    id: 'movement-id',
    medication,
    type: MovementType.IN,
    quantity: 5,
    stockAfter: 15,
  } as InventoryMovement;

  let medicationRepository: any;
  let movementRepository: any;
  let manager: any;
  let service: InventoryService;

  beforeEach(() => {
    medicationRepository = {
      create: jest.fn((data) => data),
      save: jest.fn((data) => Promise.resolve(data)),
      find: jest.fn(),
      findOne: jest.fn(),
      count: jest.fn(),
      createQueryBuilder: jest.fn(),
    };
    movementRepository = {
      find: jest.fn(),
    };
    manager = {
      findOne: jest.fn(),
      save: jest.fn((_, entity) => Promise.resolve(entity)),
      create: jest.fn((_, data) => data),
    };
    service = new InventoryService(medicationRepository, movementRepository, {
      transaction: jest.fn((callback) => callback(manager)),
    } as any);
  });

  it('crea medicamentos con valores por defecto', async () => {
    const result = await service.createMedication({
      name: 'Paracetamol',
      activeIngredient: 'Paracetamol',
    });

    expect(result).toMatchObject({
      name: 'Paracetamol',
      unit: 'unidades',
      currentStock: 0,
      minStock: 10,
      isActive: true,
    });
    expect(medicationRepository.save).toHaveBeenCalled();
  });

  it('lista, busca, actualiza y desactiva medicamentos', async () => {
    medicationRepository.find.mockResolvedValue([medication]);
    medicationRepository.findOne.mockResolvedValue({ ...medication });

    await expect(service.findAllMedications()).resolves.toEqual([medication]);
    await expect(service.findOneMedication('medication-id')).resolves.toEqual(
      medication,
    );
    await expect(
      service.updateMedication('medication-id', { minStock: 8 }),
    ).resolves.toMatchObject({ minStock: 8 });
    await expect(service.removeMedication('medication-id')).resolves.toEqual({
      message: 'Medicamento desactivado correctamente',
    });
  });

  it('lanza NotFound cuando no existe medicamento', async () => {
    medicationRepository.findOne.mockResolvedValue(null);

    await expect(service.findOneMedication('missing')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('lista stock bajo con query builder', async () => {
    const queryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([medication]),
    };
    medicationRepository.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(service.findLowStock()).resolves.toEqual([medication]);
  });

  it('registra entradas y salidas de inventario', async () => {
    manager.findOne.mockResolvedValue({ ...medication });

    await expect(
      service.createMovement({
        medicationId: 'medication-id',
        type: MovementType.IN,
        quantity: 5,
      }),
    ).resolves.toMatchObject({ stockAfter: 15 });

    manager.findOne.mockResolvedValue({ ...medication });

    await expect(
      service.createMovement({
        medicationId: 'medication-id',
        type: MovementType.OUT,
        quantity: 3,
      }),
    ).resolves.toMatchObject({ stockAfter: 7 });
  });

  it('rechaza salidas sin stock y movimientos sin medicamento', async () => {
    manager.findOne.mockResolvedValueOnce({ ...medication, currentStock: 1 });

    await expect(
      service.createMovement({
        medicationId: 'medication-id',
        type: MovementType.OUT,
        quantity: 5,
      }),
    ).rejects.toThrow(BadRequestException);

    manager.findOne.mockResolvedValueOnce(null);

    await expect(
      service.createMovement({
        medicationId: 'missing',
        type: MovementType.IN,
        quantity: 5,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('lista movimientos y movimientos por medicamento', async () => {
    medicationRepository.findOne.mockResolvedValue(medication);
    movementRepository.find.mockResolvedValue([movement]);

    await expect(service.findAllMovements()).resolves.toEqual([movement]);
    await expect(
      service.findMovementsByMedication('medication-id'),
    ).resolves.toEqual([movement]);
  });

  it('ajusta stock y rechaza ajuste sin diferencia', async () => {
    manager.findOne.mockResolvedValueOnce({ ...medication, currentStock: 10 });

    await expect(
      service.adjustStock('medication-id', { newStock: 20 }),
    ).resolves.toMatchObject({ type: MovementType.IN, quantity: 10 });

    manager.findOne.mockResolvedValueOnce({ ...medication, currentStock: 10 });

    await expect(
      service.adjustStock('medication-id', { newStock: 10 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('omite seed si ya hay medicamentos', async () => {
    medicationRepository.count.mockResolvedValue(3);

    await expect(service.seedInventory()).resolves.toEqual({
      medications: 3,
      movements: 0,
    });
  });
});
