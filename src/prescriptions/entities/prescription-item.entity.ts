import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Prescription } from './prescription.entity';
import { Medication } from '../../inventory/entities/medication.entity';

@Entity('prescription_items')
export class PrescriptionItem {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ type: () => Prescription })
  @ManyToOne(() => Prescription, (prescription) => prescription.items, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'prescriptionId' })
  prescription: Prescription;

  @ApiProperty({ type: () => Medication })
  @ManyToOne(() => Medication, { eager: true, nullable: false })
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @ApiProperty({ example: 20 })
  @Column({ type: 'int' })
  quantity: number;

  @ApiProperty({ example: '500mg' })
  @Column({ length: 100 })
  dosage: string;

  @ApiProperty({ example: 'Cada 8 horas' })
  @Column({ length: 100 })
  frequency: string;

  @ApiProperty({ example: 5 })
  @Column({ type: 'int', nullable: true })
  durationDays: number;

  @ApiProperty({ example: 'Tomar después de las comidas' })
  @Column({ type: 'text', nullable: true })
  instructions: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
