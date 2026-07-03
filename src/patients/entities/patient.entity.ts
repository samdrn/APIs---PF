import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

import { User } from '../../users/entities/user.entity';

import { ApiProperty } from '@nestjs/swagger';

@Entity('patients')
export class Patient {

    @ApiProperty({example: 'uuid'})
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({example: 'John Doe'})
    @Column({ length: 150 })
    fullName: string;

    @ApiProperty({ example: '2005-01-01' })
    @Column({ type: 'date' })
    birthDate: Date;

    @ApiProperty({example:'johndoe@gmail.com'})
    @Column({ unique: true, length: 150 })
    email: string;

    @ApiProperty({example: '+503 7000-0000'})
    @Column({ length: 20, nullable: true })
    phone: string;

    @ApiProperty({example: 'Calle 123, San Salvador, El Salvador'})
    @Column({ type: 'text', nullable: true })
    address: string;

    @ApiProperty({example: 'Hipertension Arterial, Diabetes'})
    @Column({ type: 'text', nullable: true })
    chronicDiseases: string;

    @ApiProperty({ example: 'Penicilina, Ibuprofeno, Mariscos' })
    @Column({ type: 'text', nullable: true })
    allergies: string;

    @ApiProperty({ example: 'A+, A-, B+, B-, AB+, AB-, O+ y O-'})
    @Column({ type: 'text', nullable: true })
    bloodType: string;

    @ApiProperty({ example: true })
    @Column({  default: true })
    isActive: boolean;

    @ManyToOne(() => User, { eager: true, nullable: true })
    @JoinColumn({ name: 'registeredById' })
    registeredBy: User;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}