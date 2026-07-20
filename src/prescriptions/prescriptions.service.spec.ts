import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { Consultation } from '../consultations/entities/consultations.entity';
import { Medication } from '../inventory/entities/medication.entity';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionsService } from './prescriptions.service';

describe('PrescriptionsService', () => {
  const doctor = { id: 'doctor-id', role: Role.DOCTOR };
  const otherDoctor = { id: 'other-doctor-id', role: Role.DOCTOR };
  const patient = { id: 'patient-id' };
  const consultation = {
    id: 'consultation-id',
    doctor,
    patient,
  } as Consultation;
  const medication = {
    id: 'medication-id',
    name: 'Paracetamol',
    currentStock: 20,
    isActive: true,
  } as Medication;
  const prescription = {
    id: 'prescription-id',
    consultation,
    doctor,
    patient,
    notes: 'Notas',
    isActive: true,
    items: [],
  } as Prescription;
  const dto = {
    consultationId: 'consultation-id',
    notes: 'Notas',
    items: [
      {
        medicationId: 'medication-id',
        quantity: 2,
        dosage: '500mg',
        frequency: 'Cada 8 horas',
        durationDays: 3,
      },
    ],
  };

  let prescriptionRepository: any;
  let consultationRepository: any;
  let medicationRepository: any;
  let manager: any;
  let service: PrescriptionsService;

  beforeEach(() => {
    prescriptionRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn((data) => Promise.resolve(data)),
      count: jest.fn(),
    };
    consultationRepository = {
      find: jest.fn(),
    };
    medicationRepository = {
      find: jest.fn(),
    };
    manager = {
      findOne: jest.fn(),
      save: jest.fn((_, entity) => Promise.resolve(entity)),
      create: jest.fn((_, data) => data),
    };
    service = new PrescriptionsService(
      prescriptionRepository,
      {},
      consultationRepository,
      medicationRepository,
      {
        transaction: jest.fn((callback) => callback(manager)),
      } as any,
    );
  });

  it('crea recetas y descuenta stock', async () => {
    manager.findOne
      .mockResolvedValueOnce(consultation)
      .mockResolvedValueOnce({ ...medication });

    const result = await service.create(dto, {
      sub: doctor.id,
      email: 'doctor@clinica.com',
      role: Role.DOCTOR,
      fullName: 'Doctor',
    });

    expect(result).toMatchObject({
      consultation,
      doctor,
      patient,
      isActive: true,
    });
    expect(manager.save).toHaveBeenCalledWith(
      Medication,
      expect.objectContaining({ currentStock: 18 }),
    );
  });

  it('rechaza consulta inexistente, doctor ajeno y stock insuficiente', async () => {
    manager.findOne.mockResolvedValueOnce(null);

    await expect(service.create(dto)).rejects.toThrow(NotFoundException);

    manager.findOne.mockResolvedValueOnce({
      ...consultation,
      doctor: otherDoctor,
    });

    await expect(
      service.create(dto, {
        sub: doctor.id,
        email: 'doctor@clinica.com',
        role: Role.DOCTOR,
        fullName: 'Doctor',
      }),
    ).rejects.toThrow(ForbiddenException);

    manager.findOne
      .mockResolvedValueOnce(consultation)
      .mockResolvedValueOnce({ ...medication, currentStock: 1 });

    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
  });

  it('lista recetas por rol y bloquea roles no autorizados', async () => {
    prescriptionRepository.find.mockResolvedValue([prescription]);

    await expect(
      service.findAll({
        sub: doctor.id,
        email: 'doctor@clinica.com',
        role: Role.DOCTOR,
        fullName: 'Doctor',
      }),
    ).resolves.toEqual([prescription]);

    await expect(
      service.findAll({
        sub: 'admin-id',
        email: 'admin@clinica.com',
        role: Role.ADMIN,
        fullName: 'Admin',
      }),
    ).resolves.toEqual([prescription]);

    await expect(
      service.findAll({
        sub: 'nurse-id',
        email: 'nurse@clinica.com',
        role: Role.NURSE,
        fullName: 'Nurse',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('busca recetas por id, paciente y consulta respetando contexto', async () => {
    prescriptionRepository.findOne.mockResolvedValue(prescription);
    prescriptionRepository.find.mockResolvedValue([prescription]);

    await expect(service.findOne('prescription-id')).resolves.toBe(
      prescription,
    );
    await expect(
      service.findByPatient('patient-id', {
        sub: doctor.id,
        email: 'doctor@clinica.com',
        role: Role.DOCTOR,
        fullName: 'Doctor',
      }),
    ).resolves.toEqual([prescription]);
    await expect(
      service.findByConsultation('consultation-id'),
    ).resolves.toEqual([prescription]);
  });

  it('rechaza lectura de receta inexistente o ajena', async () => {
    prescriptionRepository.findOne.mockResolvedValueOnce(null);

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);

    prescriptionRepository.findOne.mockResolvedValueOnce(prescription);

    await expect(
      service.findOne('prescription-id', {
        sub: otherDoctor.id,
        email: 'other@clinica.com',
        role: Role.DOCTOR,
        fullName: 'Other',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('actualiza y elimina recetas', async () => {
    prescriptionRepository.findOne.mockResolvedValue({ ...prescription });

    await expect(
      service.update('prescription-id', { notes: 'Actualizada' }),
    ).resolves.toMatchObject({ notes: 'Actualizada' });
    await expect(service.remove('prescription-id')).resolves.toEqual({
      message: 'Receta eliminada correctamente',
    });
  });

  it('cubre seed de recetas cuando ya existen o faltan dependencias', async () => {
    prescriptionRepository.count.mockResolvedValueOnce(2);

    await expect(service.seedPrescriptions()).resolves.toMatchObject({
      created: 2,
    });

    prescriptionRepository.count.mockResolvedValueOnce(0);
    consultationRepository.find.mockResolvedValueOnce([]);

    await expect(service.seedPrescriptions()).resolves.toMatchObject({
      created: 0,
    });

    prescriptionRepository.count.mockResolvedValueOnce(0);
    consultationRepository.find.mockResolvedValueOnce([consultation]);
    medicationRepository.find.mockResolvedValueOnce([]);

    await expect(service.seedPrescriptions()).resolves.toMatchObject({
      created: 0,
    });
  });
});
