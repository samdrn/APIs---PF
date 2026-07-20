import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Appointment } from '../appointments/entities/appointment.entity';
import { Status } from '../appointments/enums/status.enum';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { Role } from '../common/enums/role.enum';
import { Patient } from '../patients/entities/patient.entity';
import { User } from '../users/entities/user.entity';

import { CreateConsultationDto } from './dto/create-consultation.dto';
import { Consultation } from './entities/consultations.entity';

const CIE10_REGEX = /^[A-TV-Z][0-9]{2}(?:\.[0-9A-TV-Z]{1,4})?$/i;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RelationInput = string | { id?: string };

type CreateConsultationInput = Partial<CreateConsultationDto> & {
  diagnostic: string;
  comments: string;
  suggestedNext: string | Date;
  appointment?: RelationInput;
  doctor?: RelationInput;
  patient?: RelationInput;
};

function resolveRelationId(id?: string, relation?: RelationInput): string {
  if (id) {
    return id;
  }

  if (typeof relation === 'string') {
    return relation;
  }

  return relation?.id ?? '';
}

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,

    @InjectRepository(Consultation)
    private readonly consultationRepository: Repository<Consultation>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
  ) {}

  async create(
    dto: CreateConsultationInput,
    user?: AuthenticatedUser,
  ): Promise<Consultation> {
    const appointmentId = resolveRelationId(dto.appointmentId, dto.appointment);
    const doctorId = resolveRelationId(dto.doctorId, dto.doctor);
    const patientId = resolveRelationId(dto.patientId, dto.patient);

    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId },
      relations: ['doctor', 'patient'],
    });

    if (!appointment) {
      throw new NotFoundException(`Cita #${appointmentId} no encontrada`);
    }

    const doctor = await this.userRepository.findOne({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor #${doctorId} no encontrado`);
    }

    if (doctor.role && doctor.role !== Role.DOCTOR) {
      throw new BadRequestException('El usuario seleccionado no es un doctor');
    }

    if (doctor.isActive === false) {
      throw new BadRequestException('El doctor no esta activo');
    }

    const patient = await this.patientRepository.findOne({
      where: { id: patientId },
    });

    if (!patient) {
      throw new NotFoundException(`Paciente #${patientId} no encontrado`);
    }

    if (
      appointment.doctor?.id !== doctorId ||
      appointment.patient?.id !== patientId
    ) {
      throw new BadRequestException(
        'El doctor y paciente deben coincidir con los de la cita',
      );
    }

    if (user?.role === Role.DOCTOR && doctorId !== user.sub) {
      throw new ForbiddenException(
        'El doctor solo puede crear consultas de sus propias citas',
      );
    }

    if (appointment.status !== Status.CONFIRMED) {
      throw new BadRequestException(
        'La cita debe estar confirmada antes de crear una consulta',
      );
    }

    const existingConsultation = await this.consultationRepository.findOne({
      where: { appointment: { id: appointmentId } },
    });

    if (existingConsultation) {
      throw new BadRequestException('Ya existe una consulta para esta cita');
    }

    const suggestedNext = new Date(dto.suggestedNext);

    if (suggestedNext.getTime() < Date.now()) {
      throw new BadRequestException(
        'La fecha de la proxima cita debe ser futura',
      );
    }

    const diagnostic = dto.diagnostic.toUpperCase();

    if (!CIE10_REGEX.test(diagnostic)) {
      throw new BadRequestException(
        'Codigo CIE-10 invalido (ejemplo valido: A00 o A00.0)',
      );
    }

    const consultation = this.consultationRepository.create({
      diagnostic,
      comments: dto.comments,
      suggestedNext,
      doctor,
      patient,
      appointment,
    });

    return this.consultationRepository.save(consultation);
  }

  async findAll(user?: AuthenticatedUser): Promise<Consultation[]> {
    if (user?.role === Role.DOCTOR) {
      return this.consultationRepository.find({
        where: { doctor: { id: user.sub } },
        order: { createdAt: 'ASC' },
      });
    }

    return this.consultationRepository.find({
      order: { createdAt: 'ASC' },
    });
  }

  async findById(id: string, user?: AuthenticatedUser): Promise<Consultation> {
    if (!UUID_REGEX.test(id)) {
      throw new BadRequestException(`El #${id} no es un UUID valido`);
    }

    const consultation = await this.consultationRepository.findOne({
      where: { id },
    });

    if (!consultation) {
      throw new NotFoundException(`Consulta #${id} no encontrada`);
    }

    this.ensureCanReadConsultation(consultation, user);

    return consultation;
  }

  async getPatientHistory(
    patientId: string,
    user?: AuthenticatedUser,
  ): Promise<Consultation[]> {
    if (!UUID_REGEX.test(patientId)) {
      throw new BadRequestException(`El #${patientId} no es un UUID valido`);
    }

    await this.ensureCanReadPatientHistory(patientId, user);

    return this.consultationRepository.find({
      where: {
        patient: {
          id: patientId,
        },
      },
      order: { createdAt: 'ASC' },
    });
  }

  async seedConsultations(doctor: User): Promise<void> {
    const appointments = await this.appointmentRepository.find({
      where: { status: Status.CONFIRMED },
      order: { createdAt: 'ASC' },
      take: 3,
    });

    if (appointments.length === 0) {
      return;
    }

    const seeds = [
      {
        diagnostic: 'A00',
        comments: 'Comentario test',
        suggestedNext: new Date('2026-09-02T09:00:00.000Z'),
      },
      {
        diagnostic: 'A01',
        comments: 'Comentario test 1',
        suggestedNext: new Date('2026-09-03T09:00:00.000Z'),
      },
      {
        diagnostic: 'A02',
        comments: 'Comentario test 2',
        suggestedNext: new Date('2026-09-04T09:00:00.000Z'),
      },
    ];

    for (let i = 0; i < appointments.length; i++) {
      const data = seeds[i];

      if (!data) {
        continue;
      }

      const appointment = appointments[i % appointments.length];
      const patient = appointment.patient;

      const exists = await this.consultationRepository.findOne({
        where: {
          appointment: { id: appointment.id },
        },
      });

      if (!exists) {
        const consultation = this.consultationRepository.create({
          ...data,
          doctor,
          patient,
          appointment,
        });

        await this.consultationRepository.save(consultation);
      }
    }
  }

  private ensureCanReadConsultation(
    consultation: Consultation,
    user?: AuthenticatedUser,
  ): void {
    if (!user || user.role === Role.ADMIN) {
      return;
    }

    if (user.role === Role.DOCTOR && consultation.doctor.id === user.sub) {
      return;
    }

    throw new ForbiddenException('No tiene acceso a esta consulta');
  }

  private async ensureCanReadPatientHistory(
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

    throw new ForbiddenException(
      'No tiene acceso al historial de este paciente',
    );
  }
}
