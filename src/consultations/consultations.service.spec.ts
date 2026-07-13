import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { ConsultationsService } from './consultations.service';
import { Consultation } from './entities/consultations.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Patient } from '../patients/entities/patient.entity';
import { User } from '../users/entities/user.entity';
import { Status } from '../appointments/enums/status.enum';

describe('ConsultationsService', () => {
  let service: ConsultationsService;

  let appointmentRepository: jest.Mocked<Repository<Appointment>>;
  let consultationRepository: jest.Mocked<Repository<Consultation>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let patientRepository: jest.Mocked<Repository<Patient>>;

  const doctor: User = {
    id: 'doctor-id',
  } as User;

  const patient: Patient = {
    id: 'patient-id',
  } as Patient;

  const appointment: Appointment = {
    id: 'appointment-id',
    doctor,
    patient,
    status: Status.CONFIRMED,
  } as Appointment;

  const consultation: Consultation = {
    id: 'consultation-id',
    diagnostic: 'AA00',
    comments: 'comments',
    suggestedNext: new Date('2030-01-01'),
    doctor,
    patient,
    appointment,
  } as Consultation;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsultationsService,
        {
          provide: getRepositoryToken(Appointment),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Consultation),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            findBy: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Patient),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(ConsultationsService);

    appointmentRepository = module.get(getRepositoryToken(Appointment));
    consultationRepository = module.get(getRepositoryToken(Consultation));
    userRepository = module.get(getRepositoryToken(User));
    patientRepository = module.get(getRepositoryToken(Patient));
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    const dto = {
      diagnostic: 'AA00',
      comments: 'comments',
      suggestedNext: new Date('2030-01-01T00:00:00.000Z'),
      appointment,
      doctor,
      patient,
    };

    it('should create a consultation', async () => {
      appointmentRepository.findOne.mockResolvedValue(appointment);
      userRepository.findOne.mockResolvedValue(doctor);
      patientRepository.findOne.mockResolvedValue(patient);

      consultationRepository.create.mockReturnValue(consultation);
      consultationRepository.save.mockResolvedValue(consultation);

      const result = await service.create(dto);

      expect(result).toEqual(consultation);

      expect(consultationRepository.create).toHaveBeenCalledWith({
        diagnostic: dto.diagnostic,
        comments: dto.comments,
        patient,
        doctor,
        suggestedNext: new Date(dto.suggestedNext),
        appointment,
      });

      expect(consultationRepository.save).toHaveBeenCalledWith(
        consultation,
      );
    });

    it('should throw if appointment does not exist', async () => {
      appointmentRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw if patient does not exist', async () => {
      appointmentRepository.findOne.mockResolvedValue(appointment);
      patientRepository.findOne.mockResolvedValue(null);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(service.create(dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw if doctor does not exist', async () => {
      appointmentRepository.findOne.mockResolvedValue(appointment);
      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw if appointment doctor does not match dto doctor', async () => {
      appointmentRepository.findOne.mockResolvedValue({
        ...appointment,
        doctor: {
          id: 'another-doctor',
        } as User,
      });

      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(service.create(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw if appointment patient does not match dto patient', async () => {
      appointmentRepository.findOne.mockResolvedValue({
        ...appointment,
        patient: {
          id: 'another-patient',
        } as Patient,
      });

      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(service.create(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw if appointment is not confirmed', async () => {
      appointmentRepository.findOne.mockResolvedValue({
        ...appointment,
        status: Status.PENDING,
      });

      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(service.create(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw if suggested date is in the past', async () => {
      appointmentRepository.findOne.mockResolvedValue(appointment);
      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(
        service.create({
          ...dto,
          suggestedNext: new Date('2020-01-01T00:00:00.000Z'),
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if diagnostic code is invalid', async () => {
      appointmentRepository.findOne.mockResolvedValue(appointment);
      patientRepository.findOne.mockResolvedValue(patient);
      userRepository.findOne.mockResolvedValue(doctor);

      await expect(
        service.create({
          ...dto,
          diagnostic: 'invalid',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return all consultations ordered by createdAt', async () => {
      consultationRepository.find.mockResolvedValue([consultation]);

      const result = await service.findAll();

      expect(result).toEqual([consultation]);

      expect(consultationRepository.find).toHaveBeenCalledWith({
        order: {
          createdAt: 'ASC',
        },
      });
    });
  });

  describe('findById', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';

    it('should return consultation', async () => {
      consultationRepository.findOne.mockResolvedValue(consultation);

      const result = await service.findById(id);

      expect(result).toEqual(consultation);
    });

    it('should throw if id is not uuid', async () => {
      await expect(service.findById('abc')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw if consultation does not exist', async () => {
      consultationRepository.findOne.mockResolvedValue(null);

      await expect(service.findById(id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getPatientHistory', () => {
    const patientId =
      '550e8400-e29b-41d4-a716-446655440000';

    it('should return patient history', async () => {
      consultationRepository.findBy.mockResolvedValue([
        consultation,
      ]);

      const result =
        await service.getPatientHistory(patientId);

      expect(result).toEqual([consultation]);

      expect(consultationRepository.findBy).toHaveBeenCalledWith({
        patient: {
          id: patientId,
        },
      });
    });

    it('should return empty history', async () => {
      consultationRepository.findBy.mockResolvedValue([]);

      const result =
        await service.getPatientHistory(patientId);

      expect(result).toEqual([]);
    });

    it('should throw for invalid uuid', async () => {
      await expect(
        service.getPatientHistory('abc'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});