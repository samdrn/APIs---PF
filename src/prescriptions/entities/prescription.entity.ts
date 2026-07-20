import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Consultation } from '../../consultations/entities/consultations.entity';
import { User } from '../../users/entities/user.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { PrescriptionItem } from './prescription-item.entity';

@Entity('prescriptions')
export class Prescription {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ type: () => Consultation })
  @ManyToOne(() => Consultation, { eager: true, nullable: false })
  @JoinColumn({ name: 'consultationId' })
  consultation: Consultation;

  @ApiProperty({ type: () => User })
  @ManyToOne(() => User, { eager: true, nullable: false })
  @JoinColumn({ name: 'doctorId' })
  doctor: User;

  @ApiProperty({ type: () => Patient })
  @ManyToOne(() => Patient, { eager: true, nullable: false })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @ApiProperty({ example: 'Tomar con alimentos. No combinar con alcohol.' })
  @Column({ type: 'text', nullable: true })
  notes: string;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ type: () => [PrescriptionItem] })
  @OneToMany(() => PrescriptionItem, (item) => item.prescription, {
    cascade: true,
    eager: true,
  })
  items: PrescriptionItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
