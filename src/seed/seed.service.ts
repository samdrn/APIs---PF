import { Injectable } from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { PatientsService } from '../patients/patients.service';
import { AppointmentsService } from '../appointments/appointments.service';
import { ConsultationsService } from '../consultations/consultations.service';
import { PrescriptionsService } from '../prescriptions/prescriptions.service';
import { InventoryService } from '../inventory/inventory.service';

@Injectable()
export class SeedService {
  constructor(private readonly usersService: UsersService,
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

    await this.seedPatients(admin);
    await this.seedAppointments(doctor);

    return {
      message: 'Seed ejecutado correctamente',
    };
  }

  async seedPatients(user: any) {
    await this.patientsService.seedPatients(user);
  }

  async seedAppointments(doctor: any) {
    await this.appointmentsService.seedAppointments(doctor);
  }

  async seedConsultations(doctor: any) {
    await this.consultationsService.seedConsultations(doctor);
  }

  async seedInventory() {
    return this.inventoryService.seedInventory();
  }

  async seedPrescriptions() {
    return this.prescriptionsService.seedPrescriptions();
  }
}
