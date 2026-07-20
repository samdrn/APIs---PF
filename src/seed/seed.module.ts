import { Module } from '@nestjs/common';

import { UsersModule } from '../users/users.module';
import { PatientsModule } from '../patients/patients.module';
import { AppointmentsModule } from '../appointments/appointments.module';
import { InventoryModule } from '../inventory/inventory.module';
import { PrescriptionsModule } from '../prescriptions/prescriptions.module';
import { BillingModule } from '../billing/billing.module';
import { SeedGuard } from '../common/guards/seed.guard';

import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { ConsultationsModule } from '../consultations/consultations.module';

@Module({
  imports: [
    UsersModule,
    PatientsModule,
    AppointmentsModule,
    ConsultationsModule,
    InventoryModule,
    PrescriptionsModule,
    BillingModule,
  ],
  controllers: [SeedController],
  providers: [SeedService, SeedGuard],
})
export class SeedModule {}
