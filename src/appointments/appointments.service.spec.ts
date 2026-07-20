import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';
import { Status } from './enums/status.enum';
import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Role } from '../common/enums/role.enum';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';
const DOCTOR_UUID = '550e8400-e29b-41d4-a716-446655440001';
const PATIENT_UUID = '550e8400-e29b-41d4-a716-446655440002';

const futureDate = new Date('2030-01-01T15:00:00.000Z');

const mockDoctor: Partial<User> = {
  id: DOCTOR_UUID,
  fullName: 'Dra. Ana Martinez',
  email: 'doctor@clinica.com',
  role: Role.DOCTOR,
  isActive: true,
};

const mockPatient: Partial<Patient> = {
  id: PATIENT_UUID,
  fullName: 'Juan Perez',
  email: 'juanperez@gmail.com',
  isActive: true,
};

const mockAppointment: Partial<Appointment> = {
  id: VALID_UUID,
  description: 'Consulta general',
  scheduledAt: futureDate,
  durationMinutes: 30,
  status: Status.PENDING,
  doctor: mockDoctor as User,
  patient: mockPatient as Patient,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockAppointmentQueryBuilder = {
  leftJoin: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  getOne: jest.fn(),
};

const mockAppointmentRepository = {
  create: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockUserRepository = {
  findOne: jest.fn(),
};

const mockPatientRepository = {
  findOne: jest.fn(),
  find: jest.fn(),
};

describe('AppointmentsService', () => {
  let service: AppointmentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: getRepositoryToken(Appointment),
          useValue: mockAppointmentRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Patient),
          useValue: mockPatientRepository,
        },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
    mockAppointmentRepository.createQueryBuilder.mockReturnValue(
      mockAppointmentQueryBuilder,
    );
    mockAppointmentQueryBuilder.getOne.mockResolvedValue(null);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('debe crear una cita correctamente', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockDoctor);
      mockPatientRepository.findOne.mockResolvedValue(mockPatient);
      mockAppointmentQueryBuilder.getOne.mockResolvedValue(null);
      mockAppointmentRepository.create.mockReturnValue(mockAppointment);
      mockAppointmentRepository.save.mockResolvedValue(mockAppointment);

      const result = await service.create({
        description: 'Consulta general',
        scheduledAt: futureDate.toISOString(),
        doctorId: DOCTOR_UUID,
        patientId: PATIENT_UUID,
      });

      expect(result).toEqual(mockAppointment);
      expect(mockAppointmentRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si el médico no existe', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create({
          description: 'Consulta general',
          scheduledAt: futureDate.toISOString(),
          doctorId: DOCTOR_UUID,
          patientId: PATIENT_UUID,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('debe dar error si el usuario no es médico', async () => {
      mockUserRepository.findOne.mockResolvedValue({
        ...mockDoctor,
        role: Role.NURSE,
      });

      await expect(
        service.create({
          description: 'Consulta general',
          scheduledAt: futureDate.toISOString(),
          doctorId: DOCTOR_UUID,
          patientId: PATIENT_UUID,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe dar error si el paciente no existe', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockDoctor);
      mockPatientRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create({
          description: 'Consulta general',
          scheduledAt: futureDate.toISOString(),
          doctorId: DOCTOR_UUID,
          patientId: PATIENT_UUID,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('debe dar error si la fecha es pasada', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockDoctor);
      mockPatientRepository.findOne.mockResolvedValue(mockPatient);

      await expect(
        service.create({
          description: 'Consulta general',
          scheduledAt: new Date('2000-01-01T10:00:00.000Z').toISOString(),
          doctorId: DOCTOR_UUID,
          patientId: PATIENT_UUID,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe dar error si el médico ya tiene una cita en ese horario', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockDoctor);
      mockPatientRepository.findOne.mockResolvedValue(mockPatient);
      mockAppointmentQueryBuilder.getOne.mockResolvedValue(mockAppointment);

      await expect(
        service.create({
          description: 'Consulta general',
          scheduledAt: futureDate.toISOString(),
          doctorId: DOCTOR_UUID,
          patientId: PATIENT_UUID,
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('debe devolver una lista de citas', async () => {
      mockAppointmentRepository.find.mockResolvedValue([mockAppointment]);

      const result = await service.findAll();

      expect(result).toEqual([mockAppointment]);
      expect(mockAppointmentRepository.find).toHaveBeenCalledWith({
        order: { scheduledAt: 'ASC' },
      });
    });
  });

  describe('findById', () => {
    it('debe devolver una cita por id', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue(mockAppointment);

      const result = await service.findById(VALID_UUID);

      expect(result).toEqual(mockAppointment);
    });

    it('debe dar error si el id no es UUID válido', async () => {
      await expect(service.findById('id-invalido')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debe dar error si la cita no existe', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue(null);

      await expect(service.findById(VALID_UUID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('confirm', () => {
    it('debe confirmar una cita pendiente', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.PENDING,
      });
      mockAppointmentRepository.save.mockImplementation((a) => a);

      const result = await service.confirm(VALID_UUID);

      expect(result.status).toEqual(Status.CONFIRMED);
    });

    it('debe dar error al confirmar una cita cancelada', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.CANCELLED,
      });

      await expect(service.confirm(VALID_UUID)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('cancel', () => {
    it('debe cancelar una cita pendiente', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.PENDING,
      });
      mockAppointmentRepository.save.mockImplementation((a) => a);

      const result = await service.cancel(VALID_UUID);

      expect(result.status).toEqual(Status.CANCELLED);
    });

    it('debe dar error al cancelar una cita completada', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.COMPLETED,
      });

      await expect(service.cancel(VALID_UUID)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('complete', () => {
    it('debe completar una cita confirmada', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.CONFIRMED,
      });
      mockAppointmentRepository.save.mockImplementation((a) => a);

      const result = await service.complete(VALID_UUID);

      expect(result.status).toEqual(Status.COMPLETED);
    });

    it('debe dar error al completar una cita no confirmada', async () => {
      mockAppointmentRepository.findOne.mockResolvedValue({
        ...mockAppointment,
        status: Status.PENDING,
      });

      await expect(service.complete(VALID_UUID)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
