import { Injectable } from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';

@Injectable()
export class SeedService {
  constructor(private readonly usersService: UsersService) {}

  async executeSeed() {
    await this.usersService.ensureSeedUser({
      fullName: 'Administrador General',
      email: 'admin@clinica.com',
      password: 'Admin123*',
      role: Role.ADMIN,
      isActive: true,
    });

    return {
      message: 'Seed ejecutado correctamente',
    };
  }
}
