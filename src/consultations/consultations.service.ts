import { Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Consultation } from './entities/consultations.entity';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { Status } from '../appointments/enums/status.enum';
import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';

const DIAGNOSTIC_REGEX = /^[A-Z]{2}[0-9]{2,}$/
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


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

      async create(dto: CreateConsultationDto): Promise<Consultation> {

        const appointment = await this.appointmentRepository.findOne({
          where: { id: dto.appointment.id },
        });

        const doctor = await this.userRepository.findOne({
          where: { id: dto.doctor.id },
        });

        const patient = await this.patientRepository.findOne({
            where: {id: dto.patient.id}
        })
    
        if (!appointment) {
          throw new NotFoundException(`Cita #${dto.appointment.id} no encontrada`);
        }

        if (!patient) {
          throw new NotFoundException(`Paciente #${dto.doctor.id} no encontrado`);
        }

        if (!doctor) {
            throw new NotFoundException(`Doctor #${dto.doctor.id} no encontrado`);    
        }

        if (dto.doctor.id !== appointment.doctor.id || dto.patient.id !== appointment.patient.id) {
            throw new BadRequestException('El doctor y paciente debe coincidir con los de la cita')
        }

        if(!(appointment.status == Status.CONFIRMED)) {
            throw new BadRequestException('La cita debe estar confirmada antes de crear una consulta')
        }
    
        const suggestedNext = new Date(dto.suggestedNext);
    
        if (suggestedNext.getTime() < Date.now()) {
          throw new BadRequestException('La fecha de la cita debe ser futura');
        }
    
        if(!DIAGNOSTIC_REGEX.test(dto.diagnostic)) {
            throw new BadRequestException('Codigo de diagnostico invalido')

        }
    
        const consultation = this.consultationRepository.create({
            diagnostic: dto.diagnostic,
            comments: dto.comments,
            patient: dto.patient,
            doctor: dto.doctor,
            suggestedNext: suggestedNext,
            appointment: dto.appointment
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

    async getPatientHistory(patientId): Promise<Consultation[]> {
    if (!UUID_REGEX.test(patientId)) {
        throw new BadRequestException(`El #${patientId} no es un UUID válido`);
    }

    const history = await this.consultationRepository.findBy({
    patient: {
        id: patientId
    }
})

    return history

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
      }
    ];

    for (let i = 0; i < appointments.length; i++) {
      const data = seeds[i];
      const appointment = appointments[i % appointments.length];
      const patient = appointment.patient

      const exists = await this.consultationRepository.findOne({
        where: {
          doctor: { id: doctor.id },
          suggestedNext: data.suggestedNext,
        },
      });

      if (!exists) {
        const consultation = this.consultationRepository.create({
          ...data,
          doctor,
          patient,
        });

        await this.consultationRepository.save(consultation);
      }
    }
  }

}
