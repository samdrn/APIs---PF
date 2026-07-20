import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ConsultationsModule } from './consultations/consultations.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { InventoryModule } from './inventory/inventory.module';
import { SeedModule } from './seed/seed.module';
import { BillingModule } from './billing/billing.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',

        host: config.get<string>('DB_HOST'),

        port: config.get<number>('DB_PORT'),

        username: config.get<string>('DB_USERNAME'),

        password: config.get<string>('DB_PASSWORD'),

        database: config.get<string>('DB_NAME'),

        autoLoadEntities: true,

        synchronize:
          config.get<string>('NODE_ENV') !== 'production' &&
          config.get<string>('TYPEORM_SYNC', 'true') === 'true',
      }),
    }),

    AuthModule,

    UsersModule,

    PatientsModule,

    AppointmentsModule,

    ConsultationsModule,

    PrescriptionsModule,

    InventoryModule,

    SeedModule,

    BillingModule,
  ],
})
export class AppModule {}
