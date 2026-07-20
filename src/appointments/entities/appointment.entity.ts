import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ApiProperty } from '@nestjs/swagger';

import { User } from '../../users/entities/user.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Status } from '../enums/status.enum';

@Entity('appointments')
export class Appointment {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Consulta general por dolor de cabeza' })
  @Column({ length: 255 })
  description: string;

  @ApiProperty({ example: '2026-08-01T10:00:00.000Z' })
  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @ApiProperty({ example: 30 })
  @Column({ type: 'int', default: 30 })
  durationMinutes: number;

  @ApiProperty({ enum: Status, example: Status.PENDING })
  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;

  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: false })
  @JoinColumn({ name: 'doctorId' })
  doctor: User;

  @ApiProperty({ type: () => Patient })
  @ManyToOne(() => Patient, { eager: true, nullable: false })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
