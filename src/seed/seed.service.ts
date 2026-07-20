import { Injectable } from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { PatientsService } from '../patients/patients.service';
import { AppointmentsService } from '../appointments/appointments.service';
import { ConsultationsService } from '../consultations/consultations.service';
import { PrescriptionsService } from '../prescriptions/prescriptions.service';
import { InventoryService } from '../inventory/inventory.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class SeedService {
  constructor(
    private readonly usersService: UsersService,
    private readonly patientsService: PatientsService,
    private readonly appointmentsService: AppointmentsService,
    private readonly consultationsService: ConsultationsService,
    private readonly inventoryService: InventoryService,
    private readonly prescriptionsService: PrescriptionsService,
  ) {}

  async executeSeed() {
    const admin = await this.usersService.ensureSeedUser({
      fullName: 'Administrador General',
      email: 'admin@clinica.com',
      password: 'Admin123*',
      role: Role.ADMIN,
      isActive: true,
    });

    const doctor = await this.usersService.ensureSeedUser({
      fullName: 'Dra. Ana Martinez',
      email: 'doctor@clinica.com',
      password: 'Doctor123*',
      role: Role.DOCTOR,
      isActive: true,
    });

    await this.usersService.ensureSeedUser({
      fullName: 'Recepcionista General',
      email: 'recepcion@clinica.com',
      password: 'Recepcion123*',
      role: Role.RECEPTIONIST,
      isActive: true,
    });

    await this.usersService.ensureSeedUser({
      fullName: 'Enfermeria General',
      email: 'enfermeria@clinica.com',
      password: 'Enfermeria123*',
      role: Role.NURSE,
      isActive: true,
    });

    await this.seedPatients(admin);
    await this.seedAppointments(doctor);
    await this.seedConsultations(doctor);
    await this.seedInventory();
    await this.seedPrescriptions();

    return {
      message: 'Seed ejecutado correctamente',
    };
  }

  async seedPatients(user: User) {
    await this.patientsService.seedPatients(user);
  }

  async seedAppointments(doctor: User) {
    await this.appointmentsService.seedAppointments(doctor);
  }

  async seedConsultations(doctor: User) {
    await this.consultationsService.seedConsultations(doctor);
  }

  async seedInventory() {
    return this.inventoryService.seedInventory();
  }

  async seedPrescriptions() {
    return this.prescriptionsService.seedPrescriptions();
  }
}
