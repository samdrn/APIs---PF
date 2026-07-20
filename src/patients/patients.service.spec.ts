import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Billing } from '../billing/entities/billing.entity';
import { Consultation } from '../consultations/entities/consultations.entity';
import { PatientsService } from './patients.service';
import { Patient } from './entities/patient.entity';
import { Prescription } from '../prescriptions/entities/prescription.entity';

const mockPatient = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  fullName: 'Juan Perez',
  birthDate: '1989-12-31',
  email: 'juanperez@gmail.com',
  phone: '+503 7000-0000',
  address: 'Calle 123, San Salvador',
  chronicDiseases: 'Hipertension Arterial',
  allergies: 'Mariscos',
  bloodType: 'O+',
  isActive: true,
  registeredBy: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockUser = {
  id: 'user-uuid-123',
  fullName: 'Administrador',
  email: 'admin@clinica.com',
  role: 'ADMIN',
  isActive: true,
};

const mockRepository = {
  create: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
};

const mockRelationRepository = {
  find: jest.fn(),
  findOne: jest.fn(),
};

describe('PatientsService', () => {
  let service: PatientsService;
  let repository: Repository<Patient>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: getRepositoryToken(Patient),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(Appointment),
          useValue: mockRelationRepository,
        },
        {
          provide: getRepositoryToken(Consultation),
          useValue: mockRelationRepository,
        },
        {
          provide: getRepositoryToken(Prescription),
          useValue: mockRelationRepository,
        },
        {
          provide: getRepositoryToken(Billing),
          useValue: mockRelationRepository,
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    repository = module.get<Repository<Patient>>(getRepositoryToken(Patient));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('debe crear un paciente correctamente', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockPatient);
      mockRepository.save.mockResolvedValue(mockPatient);

      const result = await service.createPatient(
        {
          fullName: 'Juan Perez',
          birthDate: new Date('1989-12-31'),
          email: 'juanperez@gmail.com',
        },
        mockUser as any,
      );

      expect(result).toEqual(mockPatient);
      expect(mockRepository.create).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si el email ya existe', async () => {
      mockRepository.findOne.mockResolvedValue(mockPatient);

      await expect(
        service.createPatient(
          {
            fullName: 'Otro Juan',
            birthDate: new Date('1999-04-04'),
            email: 'juanperez@gmail.com',
          },
          mockUser as any,
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('debe devolver una lista de pacientes activos', async () => {
      mockRepository.find.mockResolvedValue([mockPatient]);

      const result = await service.findAll();

      expect(result).toEqual([mockPatient]);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        order: { createdAt: 'DESC' },
      });
    });

    it('debe devolver lista vacía si no hay pacientes', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('debe devolver un paciente por ID', async () => {
      mockRepository.findOne.mockResolvedValue(mockPatient);

      const result = await service.findById(
        '550e8400-e29b-41d4-a716-446655440000',
      );

      expect(result).toEqual(mockPatient);
    });

    it('debe dar error si el ID no es UUID válido', async () => {
      await expect(service.findById('id-invalido')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debe dar error si el paciente no existe', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.findById('550e8400-e29b-41d4-a716-446655440000'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un paciente correctamente', async () => {
      const updatedPatient = { ...mockPatient, phone: '+503 6700-7000' };
      mockRepository.findOne.mockResolvedValue(mockPatient);
      mockRepository.save.mockResolvedValue(updatedPatient);

      const result = await service.updatePatient(
        '550e8400-e29b-41d4-a716-446655440000',
        {
          phone: '+503 6700-7000',
        },
      );

      expect(result.phone).toEqual('+503 6700-7000');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si el paciente no existe', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updatePatient('550e8400-e29b-41d4-a716-446655440000', {
          phone: '+503 6700-7000',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe desactivar un paciente correctamente', async () => {
      mockRepository.findOne.mockResolvedValue({ ...mockPatient });
      mockRepository.save.mockResolvedValue({
        ...mockPatient,
        isActive: false,
      });

      const result = await service.deletePatient(
        '550e8400-e29b-41d4-a716-446655440000',
      );

      expect(result.message).toContain('desactivado correctamente');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si el paciente no existe', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.deletePatient('550e8400-e29b-41d4-a716-446655440000'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
