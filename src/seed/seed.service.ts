import { Injectable } from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { PatientsService } from '../patients/patients.service';

@Injectable()
export class SeedService {
  constructor(private readonly usersService: UsersService,
    private readonly patientsService: PatientsService,
  ) {}

  async executeSeed() {
    const admin = await this.usersService.ensureSeedUser({
      fullName: 'Administrador General',
      email: 'admin@clinica.com',
      password: 'Admin123*',
      role: Role.ADMIN,
      isActive: true,
    });

    await this.seedPatients(admin);

    return {
      message: 'Seed ejecutado correctamente',
    };
  }

  async seedPatients(user: any) {
    await this.patientsService.seedPatients(user);
  }
}
