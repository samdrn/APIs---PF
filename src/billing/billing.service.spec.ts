import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { Billing, BillingStatus, PaymentType } from './entities/billing.entity';
import { Consultation } from '../consultations/entities/consultations.entity';

describe('BillingService', () => {
  let service: BillingService;

  let billingRepository: jest.Mocked<Repository<Billing>>;
  let consultationRepository: jest.Mocked<Repository<Consultation>>;

  const consultation: Consultation = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    diagnostic: 'A00',
    comments: 'Comentario de prueba',
    suggestedNext: new Date('2030-01-01'),
  } as Consultation;

  const billing: Billing = {
    id: '660e8400-e29b-41d4-a716-446655440001',
    amount: 150.0,
    paymentType: PaymentType.CASH,
    status: BillingStatus.PENDING,
    notes: 'Notas de prueba',
    consultation,
    createdAt: new Date(),
  } as Billing;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        {
          provide: getRepositoryToken(Billing),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Consultation),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
    billingRepository = module.get(getRepositoryToken(Billing));
    consultationRepository = module.get(getRepositoryToken(Consultation));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = {
      consultationId: consultation.id,
      amount: 150.0,
      paymentType: PaymentType.CASH,
      notes: 'Notas de prueba',
    };

    it('debe crear una factura correctamente', async () => {
      consultationRepository.findOne.mockResolvedValue(consultation);

      billingRepository.findOne.mockResolvedValue(null);
      billingRepository.create.mockReturnValue(billing);
      billingRepository.save.mockResolvedValue(billing);

      const result = await service.create(dto);

      expect(result).toEqual(billing);
      expect(billingRepository.create).toHaveBeenCalled();
      expect(billingRepository.save).toHaveBeenCalledWith(billing);
    });

    it('debe dar error si la consulta no existe', async () => {
      consultationRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });

    it('debe dar error si la consulta ya tiene una factura', async () => {
      consultationRepository.findOne.mockResolvedValue(consultation);

      billingRepository.findOne.mockResolvedValue(billing);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('debe retornar lista de facturas', async () => {
      billingRepository.find.mockResolvedValue([billing]);

      const result = await service.findAll();

      expect(result).toEqual([billing]);
      expect(billingRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
    });

    it('debe retornar lista vacía si no hay facturas', async () => {
      billingRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';

    it('debe retornar factura', async () => {
      billingRepository.findOne.mockResolvedValue(billing);

      const result = await service.findById(id);

      expect(result).toEqual(billing);
    });

    it('debe dar error si el ID no es UUID válido', async () => {
      await expect(service.findById('abc')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debe dar error si la factura no existe', async () => {
      billingRepository.findOne.mockResolvedValue(null);

      await expect(service.findById(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByConsultation', () => {
    const consultationId = '550e8400-e29b-41d4-a716-446655440000';

    it('debe retornar factura', async () => {
      billingRepository.findOne.mockResolvedValue(billing);

      const result = await service.findByConsultation(consultationId);

      expect(result).toEqual(billing);
      expect(billingRepository.findOne).toHaveBeenCalledWith({
        where: { consultation: { id: consultationId } },
      });
    });

    it('debe dar error si no existe factura para la consulta', async () => {
      billingRepository.findOne.mockResolvedValue(null);

      await expect(service.findByConsultation(consultationId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';

    it('debe actualizar factura correctamente', async () => {
      const updatedBilling = { ...billing, PaymentType: PaymentType.CASH };
      billingRepository.findOne.mockResolvedValue({ ...billing });
      billingRepository.save.mockResolvedValue(updatedBilling);

      const result = await service.update(id, {
        paymentType: PaymentType.CASH,
      });

      expect(result).toEqual(updatedBilling);
      expect(billingRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si la factura está cancelada', async () => {
      billingRepository.findOne.mockResolvedValue({
        ...billing,
        status: BillingStatus.CANCELLED,
      });

      await expect(
        service.update(id, { paymentType: PaymentType.CARD }),
      ).rejects.toThrow(ConflictException);
    });

    it('debe lanzar error si la factura no existe', async () => {
      billingRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(id, { paymentType: PaymentType.CARD }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('cancel', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';

    it('debe cancelar factura correctamente', async () => {
      billingRepository.findOne.mockResolvedValue({ ...billing });
      billingRepository.save.mockResolvedValue({
        ...billing,
        status: BillingStatus.CANCELLED,
      });

      const result = await service.cancel(id);

      expect(result.message).toContain('Factura cancelada correctamente');
      expect(billingRepository.save).toHaveBeenCalled();
    });

    it('debe dar error si la factura no existe', async () => {
      billingRepository.findOne.mockResolvedValue(null);

      await expect(service.cancel(id)).rejects.toThrow(NotFoundException);
    });

    it('debe dar error si la factura ya está pagada', async () => {
      billingRepository.findOne.mockResolvedValue({
        ...billing,
        status: BillingStatus.PAID,
      });

      await expect(service.cancel(id)).rejects.toThrow(BadRequestException);
    });
  });
});
