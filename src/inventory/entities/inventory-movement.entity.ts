import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Medication } from './medication.entity';
import { MovementType } from '../enums/movement-type.enum';

@Entity('inventory_movements')
export class InventoryMovement {
  @ApiProperty({ example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ type: () => Medication })
  @ManyToOne(() => Medication, { eager: true, nullable: false })
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @ApiProperty({ enum: MovementType, example: MovementType.IN })
  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  @ApiProperty({
    example: 50,
    description: 'Cantidad movida (siempre positiva)',
  })
  @Column({ type: 'int' })
  quantity: number;

  @ApiProperty({
    example: 120,
    description: 'Stock resultante después del movimiento',
  })
  @Column({ type: 'int' })
  stockAfter: number;

  @ApiProperty({
    example: 'Compra de laboratorio',
    description: 'Motivo o referencia',
  })
  @Column({ type: 'text', nullable: true })
  reason: string;

  @ApiProperty({
    example: 'uuid-referencia',
    description: 'Ej: id de la receta que generó la salida',
  })
  @Column({ type: 'uuid', nullable: true })
  referenceId: string;

  @CreateDateColumn()
  createdAt: Date;
}
