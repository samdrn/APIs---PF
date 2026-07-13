import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToOne } from 'typeorm';

import { ApiProperty } from '@nestjs/swagger';

import { User } from '../../users/entities/user.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Appointment } from '../../appointments/entities/appointment.entity';


@Entity('consultations')
export class Consultation {

    @ApiProperty({'example': 'uuid'})
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({'example': 'A00'})
    @Column()
    diagnostic: string

    @ApiProperty({'example': 'El paciente debe tomar un descanso de 5 minutos por cada 30 minutos que pase utilizando pantallas'})
    @Column({length: 350})
    comments: string

    @ApiProperty({ example: '2026-08-01T10:00:00.000Z' })
    @Column({ type: 'timestamp' })
    suggestedNext: Date;

    @ApiProperty({ type: () => User })
    @ManyToOne(() => User, { eager: true, nullable: false })
    @JoinColumn({ name: 'doctorId' })
    doctor: User;

    @ApiProperty({ type: () => Patient })
    @ManyToOne(() => Patient, { eager: true, nullable: false })
    @JoinColumn({ name: 'patientId' })
    patient: Patient;

    @ApiProperty({ type: () => Appointment })
    @OneToOne(() => Appointment)
    @JoinColumn()
    appointment: Appointment


    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;


}