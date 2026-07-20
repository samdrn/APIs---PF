import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { Role } from '../common/enums/role.enum';
import { CreateRoleUserDto } from './dto/create-role-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateRoleUserDto } from './dto/update-role-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.usersRepository.findOne({
      where: {
        email: createUserDto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe un usuario con ese correo');
    }

    const user = this.usersRepository.create({
      fullName: createUserDto.fullName,
      email: createUserDto.email,
      role: createUserDto.role,
      isActive: createUserDto.isActive ?? true,
      passwordHash: await bcrypt.hash(createUserDto.password, 10),
    });

    const saved = await this.usersRepository.save(user);

    return this.toPublicUser(saved);
  }

  async createWithRole(createUserDto: CreateRoleUserDto, role: Role) {
    return this.create({
      ...createUserDto,
      role,
    });
  }

  async findAll() {
    const users = await this.usersRepository.find({
      order: {
        fullName: 'ASC',
      },
    });

    return users.map((user) => this.toPublicUser(user));
  }

  async findByRole(role: Role) {
    const users = await this.usersRepository.find({
      where: {
        role,
      },
      order: {
        fullName: 'ASC',
      },
    });

    return users.map((user) => this.toPublicUser(user));
  }

  async findOneByRole(id: string, role: Role) {
    const user = await this.findUserEntityByRole(id, role);

    return this.toPublicUser(user);
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return this.toPublicUser(user);
  }

  async findByEmailWithPassword(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        passwordHash: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 10);

      delete updateUserDto.password;
    }

    Object.assign(user, updateUserDto);

    const saved = await this.usersRepository.save(user);

    return this.toPublicUser(saved);
  }

  async updateByRole(id: string, role: Role, updateUserDto: UpdateRoleUserDto) {
    const user = await this.findUserEntityByRole(id, role);

    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 10);

      delete updateUserDto.password;
    }

    Object.assign(user, updateUserDto);

    const saved = await this.usersRepository.save(user);

    return this.toPublicUser(saved);
  }

  async remove(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.usersRepository.remove(user);

    return {
      message: 'Usuario eliminado correctamente',
    };
  }

  async removeByRole(id: string, role: Role) {
    const user = await this.findUserEntityByRole(id, role);

    await this.usersRepository.remove(user);

    return {
      message: 'Usuario eliminado correctamente',
    };
  }

  async ensureSeedUser(createUserDto: CreateUserDto) {
    const existingUser = await this.usersRepository.findOne({
      where: {
        email: createUserDto.email,
      },
    });

    if (existingUser) {
      return existingUser;
    }

    const user = this.usersRepository.create({
      fullName: createUserDto.fullName,
      email: createUserDto.email,
      role: createUserDto.role,
      passwordHash: await bcrypt.hash(createUserDto.password, 10),
      isActive: true,
    });

    return this.usersRepository.save(user);
  }

  private async findUserEntityByRole(id: string, role: Role) {
    const user = await this.usersRepository.findOne({
      where: { id, role },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado para este rol');
    }

    return user;
  }

  private toPublicUser(user: User) {
    const { passwordHash, ...publicUser } = user;

    void passwordHash;

    return publicUser;
  }
}
