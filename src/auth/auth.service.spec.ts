import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { Role } from '../common/enums/role.enum';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const user = {
    id: 'user-id',
    fullName: 'Administrador',
    email: 'admin@clinica.com',
    role: Role.ADMIN,
    isActive: true,
    passwordHash: bcrypt.hashSync('Admin123*', 10),
  };

  let usersService: any;
  let jwtService: any;
  let service: AuthService;

  beforeEach(() => {
    usersService = {
      findByEmailWithPassword: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('jwt-token'),
    };
    service = new AuthService(usersService, jwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('inicia sesion y devuelve JWT con usuario publico', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(user);

    await expect(
      service.login({ email: user.email, password: 'Admin123*' }),
    ).resolves.toEqual({
      accessToken: 'jwt-token',
      tokenType: 'Bearer',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  });

  it('rechaza usuario inexistente, inactivo o password invalido', async () => {
    usersService.findByEmailWithPassword.mockResolvedValueOnce(null);

    await expect(
      service.login({ email: user.email, password: 'Admin123*' }),
    ).rejects.toThrow(UnauthorizedException);

    usersService.findByEmailWithPassword.mockResolvedValueOnce({
      ...user,
      isActive: false,
    });

    await expect(
      service.login({ email: user.email, password: 'Admin123*' }),
    ).rejects.toThrow(UnauthorizedException);

    usersService.findByEmailWithPassword.mockResolvedValueOnce(user);

    await expect(
      service.login({ email: user.email, password: 'Wrong123*' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
