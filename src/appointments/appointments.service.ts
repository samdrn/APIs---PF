import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Appointment } from './entities/appointment.entity';
import { Status } from './enums/status.enum';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Role } from '../common/enums/role.enum';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
  ) {}

  async create(dto: CreateAppointmentDto): Promise<Appointment> {
    const doctor = await this.userRepository.findOne({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Médico #${dto.doctorId} no encontrado`);
    }

    if (doctor.role !== Role.DOCTOR) {
      throw new BadRequestException('El usuario seleccionado no es un médico');
    }

    if (!doctor.isActive) {
      throw new BadRequestException('El médico no está activo');
    }

    const patient = await this.patientRepository.findOne({
      where: { id: dto.patientId },
    });

    if (!patient) {
      throw new NotFoundException(`Paciente #${dto.patientId} no encontrado`);
    }

    const scheduledAt = new Date(dto.scheduledAt);

    if (scheduledAt.getTime() < Date.now()) {
      throw new BadRequestException('La fecha de la cita debe ser futura');
    }

    const durationMinutes = dto.durationMinutes ?? 30;
    this.validateScheduleWindow(scheduledAt, durationMinutes);

    await this.ensureDoctorAvailability(
      dto.doctorId,
      scheduledAt,
      durationMinutes,
    );

    const appointment = this.appointmentRepository.create({
      description: dto.description,
      scheduledAt,
      durationMinutes,
      status: Status.PENDING,
      doctor,
      patient,
    });

    return this.appointmentRepository.save(appointment);
  }

  async findAll(user?: AuthenticatedUser): Promise<Appointment[]> {
    if (user?.role === Role.DOCTOR) {
      return this.appointmentRepository.find({
        where: { doctor: { id: user.sub } },
        order: { scheduledAt: 'ASC' },
      });
    }

    return this.appointmentRepository.find({
      order: { scheduledAt: 'ASC' },
    });
  }

  async findById(id: string, user?: AuthenticatedUser): Promise<Appointment> {
    if (!UUID_REGEX.test(id)) {
      throw new BadRequestException(`El #${id} no es un UUID válido`);
    }

    const appointment = await this.appointmentRepository.findOne({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException(`Cita #${id} no encontrada`);
    }

    this.ensureCanReadAppointment(appointment, user);

    return appointment;
  }

  async confirm(id: string, user?: AuthenticatedUser): Promise<Appointment> {
    const appointment = await this.findById(id, user);

    if (appointment.status === Status.CANCELLED) {
      throw new BadRequestException('No se puede confirmar una cita cancelada');
    }

    if (appointment.status === Status.COMPLETED) {
      throw new BadRequestException(
        'No se puede confirmar una cita completada',
      );
    }

    if (appointment.status === Status.CONFIRMED) {
      throw new BadRequestException('La cita ya está confirmada');
    }

    appointment.status = Status.CONFIRMED;

    return this.appointmentRepository.save(appointment);
  }

  async cancel(id: string, user?: AuthenticatedUser): Promise<Appointment> {
    const appointment = await this.findById(id, user);

    if (appointment.status === Status.CANCELLED) {
      throw new BadRequestException('La cita ya está cancelada');
    }

    if (appointment.status === Status.COMPLETED) {
      throw new BadRequestException('No se puede cancelar una cita completada');
    }

    appointment.status = Status.CANCELLED;

    return this.appointmentRepository.save(appointment);
  }

  async complete(id: string, user?: AuthenticatedUser): Promise<Appointment> {
    const appointment = await this.findById(id, user);

    if (appointment.status !== Status.CONFIRMED) {
      throw new BadRequestException(
        'Solo se puede completar una cita confirmada',
      );
    }

    appointment.status = Status.COMPLETED;

    return this.appointmentRepository.save(appointment);
  }

  async update(id: string, dto: UpdateAppointmentDto): Promise<Appointment> {
    const appointment = await this.findById(id);

    if (
      appointment.status === Status.CANCELLED ||
      appointment.status === Status.COMPLETED
    ) {
      throw new BadRequestException(
        'No se puede modificar una cita cancelada o completada',
      );
    }

    if (dto.doctorId) {
      const doctor = await this.userRepository.findOne({
        where: { id: dto.doctorId },
      });

      if (!doctor) {
        throw new NotFoundException(`Médico #${dto.doctorId} no encontrado`);
      }

      if (doctor.role !== Role.DOCTOR) {
        throw new BadRequestException(
          'El usuario seleccionado no es un médico',
        );
      }

      appointment.doctor = doctor;
    }

    if (dto.description) {
      appointment.description = dto.description;
    }

    if (dto.scheduledAt) {
      const scheduledAt = new Date(dto.scheduledAt);

      if (scheduledAt.getTime() < Date.now()) {
        throw new BadRequestException('La fecha de la cita debe ser futura');
      }

      appointment.scheduledAt = scheduledAt;
    }

    if (dto.durationMinutes) {
      appointment.durationMinutes = dto.durationMinutes;
    }

    this.validateScheduleWindow(
      appointment.scheduledAt,
      appointment.durationMinutes,
    );

    await this.ensureDoctorAvailability(
      appointment.doctor.id,
      appointment.scheduledAt,
      appointment.durationMinutes,
      appointment.id,
    );

    return this.appointmentRepository.save(appointment);
  }

  private async ensureDoctorAvailability(
    doctorId: string,
    scheduledAt: Date,
    durationMinutes: number,
    ignoreAppointmentId?: string,
  ): Promise<void> {
    const endAt = new Date(scheduledAt.getTime() + durationMinutes * 60_000);

    const query = this.appointmentRepository
      .createQueryBuilder('appointment')
      .leftJoin('appointment.doctor', 'doctor')
      .where('doctor.id = :doctorId', { doctorId })
      .andWhere('appointment.status IN (:...statuses)', {
        statuses: [Status.PENDING, Status.CONFIRMED],
      })
      .andWhere('appointment.scheduledAt < :endAt', { endAt })
      .andWhere(
        `(appointment.scheduledAt + (appointment.durationMinutes * interval '1 minute')) > :scheduledAt`,
        { scheduledAt },
      );

    if (ignoreAppointmentId) {
      query.andWhere('appointment.id != :ignoreAppointmentId', {
        ignoreAppointmentId,
      });
    }

    const conflict = await query.getOne();

    if (conflict) {
      throw new ConflictException(
        'El médico ya tiene una cita agendada en ese horario',
      );
    }
  }

  private validateScheduleWindow(
    scheduledAt: Date,
    durationMinutes: number,
  ): void {
    const minutes = scheduledAt.getMinutes();
    const day = scheduledAt.getDay();
    const startHour = scheduledAt.getHours();
    const endAt = new Date(scheduledAt.getTime() + durationMinutes * 60_000);
    const endHour = endAt.getHours();

    if (day === 0 || day === 6) {
      throw new BadRequestException(
        'Las citas solo se agendan de lunes a viernes',
      );
    }

    if (minutes % 15 !== 0) {
      throw new BadRequestException(
        'La cita debe iniciar en intervalos de 15 minutos',
      );
    }

    if (
      startHour < 7 ||
      endHour > 18 ||
      (endHour === 18 && endAt.getMinutes() > 0)
    ) {
      throw new BadRequestException(
        'La cita debe estar dentro del horario 07:00-18:00',
      );
    }
  }

  private ensureCanReadAppointment(
    appointment: Appointment,
    user?: AuthenticatedUser,
  ): void {
    if (
      !user ||
      user.role === Role.ADMIN ||
      user.role === Role.RECEPTIONIST ||
      user.role === Role.NURSE
    ) {
      return;
    }

    if (user.role === Role.DOCTOR && appointment.doctor.id === user.sub) {
      return;
    }

    throw new ForbiddenException('No tiene acceso a esta cita');
  }

  async seedAppointments(doctor: User): Promise<void> {
    const patients = await this.patientRepository.find({
      where: { isActive: true },
      order: { createdAt: 'ASC' },
      take: 3,
    });

    if (patients.length === 0) {
      return;
    }

    const seeds = [
      {
        description: 'Consulta general',
        scheduledAt: new Date('2026-09-01T09:00:00.000Z'),
        status: Status.PENDING,
      },
      {
        description: 'Control de presión arterial',
        scheduledAt: new Date('2026-09-01T10:00:00.000Z'),
        status: Status.CONFIRMED,
      },
      {
        description: 'Chequeo de rutina',
        scheduledAt: new Date('2026-09-02T09:00:00.000Z'),
        status: Status.PENDING,
      },
    ];

    for (let i = 0; i < seeds.length; i++) {
      const data = seeds[i];
      const patient = patients[i % patients.length];

      const exists = await this.appointmentRepository.findOne({
        where: {
          doctor: { id: doctor.id },
          scheduledAt: data.scheduledAt,
        },
      });

      if (!exists) {
        const appointment = this.appointmentRepository.create({
          ...data,
          doctor,
          patient,
        });

        await this.appointmentRepository.save(appointment);
      }
    }
  }
}
