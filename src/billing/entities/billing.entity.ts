import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToOne } from 'typeorm';

import { Consultation } from '../../consultations/entities/consultations.entity';

import { ApiProperty } from '@nestjs/swagger';

export enum PaymentType {
    CASH = 'CASH',
    CARD = 'CARD',
    INSURANCE = 'INSURANCE'
}

export enum BillingStatus {
    PENDING = 'PENDING',
    PAID = 'PAID',
    CANCELLED = 'CANCELLED'
}

@Entity('billing')
export class Billing {

    @ApiProperty({example: 'uuid'})
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({example: '150.00'})
    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @ApiProperty({ enum: PaymentType, example: PaymentType.CASH })
    @Column({ type: 'enum', enum: PaymentType })
    paymentType: PaymentType;

    @ApiProperty({enum: BillingStatus, example: BillingStatus.PENDING})
    @Column({ type: 'enum', enum: BillingStatus, default: BillingStatus.PENDING })
    status: BillingStatus;

    @ApiProperty({example: 'Consulta general'})
    @Column({ type: 'text', nullable: true })
    notes: string;

    @ApiProperty({ type: () => Consultation })
    @OneToOne(() => Consultation, {eager: true})
    @JoinColumn({ name: 'consultationId' })
    consultation: Consultation;

    @CreateDateColumn()
    createdAt: Date;
}