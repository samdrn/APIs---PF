import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('medications')
export class Medication {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Paracetamol 500mg' })
  @Column({ length: 150 })
  name: string;

  @ApiProperty({ example: 'Paracetamol' })
  @Column({ length: 150, nullable: true })
  activeIngredient: string;

  @ApiProperty({ example: 'Analgésico y antipirético' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ example: 'tabletas' })
  @Column({ length: 50, default: 'unidades' })
  unit: string;

  @ApiProperty({ example: 100 })
  @Column({ type: 'int', default: 0 })
  currentStock: number;

  @ApiProperty({ example: 20 })
  @Column({ type: 'int', default: 10 })
  minStock: number;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
