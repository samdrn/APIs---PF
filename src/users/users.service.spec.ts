import { ConflictException, NotFoundException } from '@nestjs/common';

import { Role } from '../common/enums/role.enum';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const user = {
    id: 'user-id',
    fullName: 'Dra. Ana Martinez',
    email: 'doctor@clinica.com',
    role: Role.DOCTOR,
    isActive: true,
    passwordHash: 'hashed-password',
  } as User;

  let repository: any;
  let service: UsersService;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      create: jest.fn((data) => data),
      save: jest.fn((data) => Promise.resolve({ id: 'user-id', ...data })),
      find: jest.fn(),
      remove: jest.fn(),
    };
    service = new UsersService(repository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('crea usuarios sin exponer passwordHash', async () => {
    repository.findOne.mockResolvedValue(null);

    const result = await service.create({
      fullName: user.fullName,
      email: user.email,
      password: 'Doctor123*',
      role: Role.DOCTOR,
    });

    expect(result).toMatchObject({
      id: 'user-id',
      email: user.email,
      role: Role.DOCTOR,
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rechaza correos duplicados', async () => {
    repository.findOne.mockResolvedValue(user);

    await expect(
      service.create({
        fullName: user.fullName,
        email: user.email,
        password: 'Doctor123*',
        role: Role.DOCTOR,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('crea usuario con rol especifico', async () => {
    repository.findOne.mockResolvedValue(null);

    const result = await service.createWithRole(
      {
        fullName: 'Enfermeria General',
        email: 'enfermeria@clinica.com',
        password: 'Enfermeria123*',
      },
      Role.NURSE,
    );

    expect(result.role).toBe(Role.NURSE);
  });

  it('lista usuarios generales y por rol', async () => {
    repository.find.mockResolvedValue([user]);

    await expect(service.findAll()).resolves.toEqual([
      expect.not.objectContaining({ passwordHash: expect.any(String) }),
    ]);
    await expect(service.findByRole(Role.DOCTOR)).resolves.toEqual([
      expect.objectContaining({ role: Role.DOCTOR }),
    ]);
  });

  it('busca usuarios por id y por rol', async () => {
    repository.findOne.mockResolvedValue(user);

    await expect(service.findOne('user-id')).resolves.toMatchObject({
      id: 'user-id',
    });
    await expect(
      service.findOneByRole('user-id', Role.DOCTOR),
    ).resolves.toMatchObject({
      role: Role.DOCTOR,
    });
  });

  it('lanza NotFound al buscar, actualizar o eliminar usuarios inexistentes', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    await expect(
      service.update('missing', { fullName: 'Nuevo' }),
    ).rejects.toThrow(NotFoundException);
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    await expect(service.findOneByRole('missing', Role.ADMIN)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('actualiza usuarios y usuarios por rol', async () => {
    repository.findOne.mockResolvedValue({ ...user });
    repository.save.mockImplementation((data) => Promise.resolve(data));

    await expect(
      service.update('user-id', {
        fullName: 'Nombre Actualizado',
        password: 'Nuevo123*',
      }),
    ).resolves.toMatchObject({ fullName: 'Nombre Actualizado' });

    await expect(
      service.updateByRole('user-id', Role.DOCTOR, {
        email: 'doctor.nuevo@clinica.com',
      }),
    ).resolves.toMatchObject({ email: 'doctor.nuevo@clinica.com' });
  });

  it('elimina usuarios generales y por rol', async () => {
    repository.findOne.mockResolvedValue(user);

    await expect(service.remove('user-id')).resolves.toEqual({
      message: 'Usuario eliminado correctamente',
    });
    await expect(service.removeByRole('user-id', Role.DOCTOR)).resolves.toEqual(
      {
        message: 'Usuario eliminado correctamente',
      },
    );
  });

  it('busca usuarios para login y asegura seeds', async () => {
    repository.findOne.mockResolvedValueOnce(user);

    await expect(service.findByEmailWithPassword(user.email)).resolves.toBe(
      user,
    );

    repository.findOne.mockResolvedValueOnce(user);
    await expect(
      service.ensureSeedUser({
        fullName: user.fullName,
        email: user.email,
        password: 'Doctor123*',
        role: Role.DOCTOR,
      }),
    ).resolves.toBe(user);

    repository.findOne.mockResolvedValueOnce(null);
    await expect(
      service.ensureSeedUser({
        fullName: user.fullName,
        email: user.email,
        password: 'Doctor123*',
        role: Role.DOCTOR,
      }),
    ).resolves.toMatchObject({ email: user.email });
  });
});
