import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrescriptionsService } from './prescriptions.service';
import { PrescriptionsController } from './prescriptions.controller';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionItem } from './entities/prescription-item.entity';
import { Medication } from '../inventory/entities/medication.entity';
import { Consultation } from '../consultations/entities/consultations.entity';
// Si el archivo de Carlos se llama distinto, ajusta el import.
// Posibles nombres: consultation.entity.ts o consultations.entity.ts

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Prescription,
      PrescriptionItem,
      Medication,
      Consultation,
    ]),
  ],
  controllers: [PrescriptionsController],
  providers: [PrescriptionsService],
  exports: [PrescriptionsService, TypeOrmModule],
})
export class PrescriptionsModule {}
