import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Consultation } from './entities/consultations.entity';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { Status } from '../appointments/enums/status.enum';
import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Role } from '../common/enums/role.enum';

const DIAGNOSTIC_REGEX = /^[A-Z]{2}[0-9]{2,}$/;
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
    private appointmentRepository: Repository<Appointment>,

    @InjectRepository(Consultation)
    private consultationRepository: Repository<Consultation>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
  ) {}

  async create(dto: CreateConsultationInput): Promise<Consultation> {
    // El DTO manda UUIDs (string), no objetos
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
        'El doctor y paciente debe coincidir con los de la cita',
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
        'La fecha de la próxima cita debe ser futura',
      );
    }

    // El regex exige 2 letras + números: AA00, AB12, etc.
    if (!DIAGNOSTIC_REGEX.test(dto.diagnostic)) {
      throw new BadRequestException(
        'Codigo de diagnostico invalido (ejemplo válido: AA00)',
      );
    }

    const consultation = this.consultationRepository.create({
      diagnostic: dto.diagnostic,
      comments: dto.comments,
      suggestedNext,
      doctor, // entidad real
      patient, // entidad real
      appointment, // entidad real
    });

    return this.consultationRepository.save(consultation);
  }

  async findAll(): Promise<Consultation[]> {
    return this.consultationRepository.find({
      order: { createdAt: 'ASC' },
    });
  }

  async findById(id: string): Promise<Consultation> {
    if (!UUID_REGEX.test(id)) {
      throw new BadRequestException(`El #${id} no es un UUID válido`);
    }

    const consultation = await this.consultationRepository.findOne({
      where: { id },
    });

    if (!consultation) {
      throw new NotFoundException(`Cita #${id} no encontrada`);
    }

    return consultation;
  }

  async getPatientHistory(patientId: string): Promise<Consultation[]> {
    if (!UUID_REGEX.test(patientId)) {
      throw new BadRequestException(`El #${patientId} no es un UUID válido`);
    }

    const history = await this.consultationRepository.findBy({
      patient: {
        id: patientId,
      },
    });

    return history;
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
        diagnostic: 'AA00',
        comments: 'Comentario test',
        suggestedNext: new Date('2026-09-02T09:00:00.000Z'),
      },
      {
        diagnostic: 'AA01',
        comments: 'Comentario test 1',
        suggestedNext: new Date('2026-09-03T09:00:00.000Z'),
      },
      {
        diagnostic: 'AA02',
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
}
