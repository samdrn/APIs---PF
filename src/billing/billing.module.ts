import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Billing } from './entities/billing.entity';
import { Consultation } from '../consultations/entities/consultations.entity';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';

@Module({
  providers: [BillingService],
  controllers: [BillingController],
  imports: [TypeOrmModule.forFeature([Billing, Consultation])],
  exports: [BillingService],
})
export class BillingModule {}
