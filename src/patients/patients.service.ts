import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Appointment } from '../appointments/entities/appointment.entity';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { Billing } from '../billing/entities/billing.entity';
import { Consultation } from '../consultations/entities/consultations.entity';
import { Role } from '../common/enums/role.enum';
import { Prescription } from '../prescriptions/entities/prescription.entity';
import { User } from '../users/entities/user.entity';

import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Patient } from './entities/patient.entity';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,

    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,

    @InjectRepository(Consultation)
    private readonly consultationRepository: Repository<Consultation>,

    @InjectRepository(Prescription)
    private readonly prescriptionRepository: Repository<Prescription>,

    @InjectRepository(Billing)
    private readonly billingRepository: Repository<Billing>,
  ) {}

  async createPatient(dto: CreatePatientDto, user: User): Promise<Patient> {
    const existingPatient = await this.patientRepository.findOne({
      where: { email: dto.email },
    });

    if (existingPatient) {
      throw new ConflictException('Ya existe un paciente con ese email');
    }

    const patient = this.patientRepository.create({
      ...dto,
      registeredBy: user,
    });

    return this.patientRepository.save(patient);
  }

  async findAll(user?: AuthenticatedUser): Promise<Patient[]> {
    if (user?.role === Role.DOCTOR) {
      return this.findPatientsByDoctor(user.sub);
    }

    return this.patientRepository.find({
      where: {
        isActive: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findById(id: string, user?: AuthenticatedUser): Promise<Patient> {
    this.validateUuid(id);

    const patient = await this.patientRepository.findOne({ where: { id } });

    if (!patient) {
      throw new NotFoundException(`Paciente #${id} no encontrado`);
    }

    await this.ensureCanReadPatient(id, user);

    return patient;
  }

  async updatePatient(
    id: string,
    dto: UpdatePatientDto,
    user?: AuthenticatedUser,
  ): Promise<Patient> {
    const patient = await this.findById(id, user);

    if (dto.fullName) patient.fullName = dto.fullName;
    if (dto.birthDate) patient.birthDate = dto.birthDate;
    if (dto.email) patient.email = dto.email;
    if (dto.phone) patient.phone = dto.phone;
    if (dto.address) patient.address = dto.address;
    if (dto.chronicDiseases) patient.chronicDiseases = dto.chronicDiseases;
    if (dto.allergies) patient.allergies = dto.allergies;
    if (dto.bloodType) patient.bloodType = dto.bloodType;
    if (dto.isActive !== undefined) patient.isActive = dto.isActive;

    return this.patientRepository.save(patient);
  }

  async deletePatient(id: string): Promise<{ message: string }> {
    const patient = await this.findById(id);
    patient.isActive = false;
    await this.patientRepository.save(patient);
    return {
      message: `Paciente ${patient.fullName} desactivado correctamente`,
    };
  }

  async getClinicalRecord(id: string, user: AuthenticatedUser) {
    const patient = await this.findById(id, user);

    if (user.role === Role.RECEPTIONIST || user.role === Role.NURSE) {
      throw new ForbiddenException('No tiene acceso al expediente clinico');
    }

    const [appointments, consultations, prescriptions, billings] =
      await Promise.all([
        this.appointmentRepository.find({
          where: { patient: { id } },
          order: { scheduledAt: 'ASC' },
        }),
        this.consultationRepository.find({
          where: { patient: { id } },
          order: { createdAt: 'ASC' },
        }),
        this.prescriptionRepository.find({
          where: { patient: { id }, isActive: true },
          order: { createdAt: 'ASC' },
        }),
        this.billingRepository.find({
          where: { consultation: { patient: { id } } },
          order: { createdAt: 'ASC' },
        }),
      ]);

    const timeline = [
      ...appointments.map((appointment) => ({
        type: 'APPOINTMENT',
        date: appointment.scheduledAt,
        data: appointment,
      })),
      ...consultations.map((consultation) => ({
        type: 'CONSULTATION',
        date: consultation.createdAt,
        data: consultation,
      })),
      ...prescriptions.map((prescription) => ({
        type: 'PRESCRIPTION',
        date: prescription.createdAt,
        data: prescription,
      })),
      ...billings.map((billing) => ({
        type: 'BILLING',
        date: billing.createdAt,
        data: billing,
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
      patient,
      appointments,
      consultations,
      prescriptions,
      billings,
      timeline,
    };
  }

  async seedPatients(user: User): Promise<void> {
    const patients = [
      {
        fullName: 'Juan Perez',
        birthDate: new Date('1990-01-01'),
        email: 'juanperez@gmail.com',
        phone: '+503 7000-0000',
        address: 'Calle 123, San Salvador, El Salvador',
        chronicDiseases: 'Hipertension Arterial',
        allergies: 'Mariscos',
        bloodType: 'O+',
      },
      {
        fullName: 'Maria Rivas',
        birthDate: new Date('2005-03-05'),
        email: 'mariarivas@gmail.com',
        phone: '+503 6000-0000',
        address: 'Pasaje 123, Colonia Escalon',
        chronicDiseases: 'Diabetes Tipo 2',
        allergies: 'Penicilina',
        bloodType: 'A+',
      },
      {
        fullName: 'Carlos Rodriguez',
        birthDate: new Date('1995-02-05'),
        email: 'carlosrodriguez@gmail.com',
        phone: '+503 7700-6000',
        address: 'Colonia San Jose, San Salvador, El Salvador',
        chronicDiseases: 'Asma',
        allergies: 'Ibuprofeno',
        bloodType: 'B+',
      },
    ];

    for (const data of patients) {
      const exists = await this.patientRepository.findOne({
        where: { email: data.email },
      });

      if (!exists) {
        const patient = this.patientRepository.create({
          ...data,
          registeredBy: user,
        });
        await this.patientRepository.save(patient);
      }
    }
  }

  private async findPatientsByDoctor(doctorId: string): Promise<Patient[]> {
    const appointments = await this.appointmentRepository.find({
      where: {
        doctor: { id: doctorId },
        patient: { isActive: true },
      },
      order: {
        scheduledAt: 'DESC',
      },
    });

    const patients = appointments.map((appointment) => appointment.patient);
    const unique = new Map(patients.map((patient) => [patient.id, patient]));

    return [...unique.values()];
  }

  private async ensureCanReadPatient(
    patientId: string,
    user?: AuthenticatedUser,
  ): Promise<void> {
    if (!user || user.role === Role.ADMIN) {
      return;
    }

    if (user.role === Role.DOCTOR) {
      const appointment = await this.appointmentRepository.findOne({
        where: {
          patient: { id: patientId },
          doctor: { id: user.sub },
        },
      });

      if (appointment) {
        return;
      }
    }

    throw new ForbiddenException('No tiene acceso a este paciente');
  }

  private validateUuid(id: string): void {
    if (!UUID_REGEX.test(id)) {
      throw new BadRequestException(`El #${id} no es un UUID valido`);
    }
  }
}
