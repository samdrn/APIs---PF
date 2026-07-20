import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Patient } from './entities/patient.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Billing } from '../billing/entities/billing.entity';
import { Consultation } from '../consultations/entities/consultations.entity';
import { Prescription } from '../prescriptions/entities/prescription.entity';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      Appointment,
      Consultation,
      Prescription,
      Billing,
    ]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
