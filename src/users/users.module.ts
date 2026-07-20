import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity';

import { AdminsController } from './admins.controller';
import { DoctorsController } from './doctors.controller';
import { NursesController } from './nurses.controller';
import { ReceptionistsController } from './receptionists.controller';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],

  controllers: [
    AdminsController,
    DoctorsController,
    NursesController,
    ReceptionistsController,
    UsersController,
  ],

  providers: [UsersService],

  exports: [UsersService, TypeOrmModule],
})
export class UsersModule {}
