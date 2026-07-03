import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Patient } from '../patients/entities/patient.entity';

import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

import { User } from '../users/entities/user.entity';

@Injectable()
export class PatientsService {
    constructor(
        @InjectRepository(Patient)
        private readonly patientRepository: Repository<Patient>,
    ) { }

    async createPatient(dto: CreatePatientDto, user: User): Promise<Patient> {
        const existingPatient = await this.patientRepository.findOne({ where: { email: dto.email } });

        if (existingPatient) {
            throw new ConflictException('Ya existe un paciente con ese email');
        }

        const patient = this.patientRepository.create({
            ...dto,
            registeredBy: user,
        });

        return this.patientRepository.save(patient);
    }

    async findAll(): Promise<Patient[]> {        
        return this.patientRepository.find({
            where: {
                isActive: true,
            },
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async findById(id: string): Promise<Patient> {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
            throw new BadRequestException(`El #${id} no es un UUID válido`);
        }

        const patient = await this.patientRepository.findOne({ where: { id } });

        if (!patient) throw new NotFoundException(`Paciente #${id} no encontrado`);

        return patient;
    }

    async updatePatient(id: string, dto: UpdatePatientDto): Promise<Patient> {
        const patient = await this.findById(id);

        if (dto.fullName) patient.fullName = dto.fullName;
        if (dto.birthDate) patient.birthDate = dto.birthDate;
        if (dto.email) patient.email = dto.email;
        if (dto.phone) patient.phone = dto.phone;
        if (dto.address) patient.address = dto.address;
        if (dto.chronicDiseases) patient.chronicDiseases = dto.chronicDiseases;
        if (dto.allergies) patient.allergies = dto.allergies;
        if (dto.bloodType) patient.bloodType = dto.bloodType;
        if (dto.isActive !== undefined) patient.isActive = dto.isActive;

        return this.patientRepository.save(patient);
    }

    async deletePatient(id: string): Promise<{ message: string }> {
        const patient = await this.findById(id);
        patient.isActive = false;
        await this.patientRepository.save(patient);
        return { message: `Paciente ${patient.fullName} desactivado correctamente` };
    }

    async seedPatients(user: User): Promise<void> {
        const patients = [
            {
                fullName: 'Juan Perez',
                birthDate: new Date('1990-01-01'),
                email: 'juanperez@gmail.com',
                phone: '+503 7000-0000',
                address: 'Calle 123, San Salvador, El Salvador',
                chronicDiseases: 'Hipertension Arterial',
                allergies: 'Mariscos',
                bloodType: 'O+'
            },
            {
                fullName: 'Maria Rivas',
                birthDate: new Date('2005-03-05'),
                email: 'mariarivas@gmail.com',
                phone: '+503 6000-0000',
                address: 'Pasaje 123, Colonia Escalón',
                chronicDiseases: 'Diabetes Tipo 2',
                allergies: 'Penicilina',
                bloodType: 'A+'
            },
            {
                fullName: 'Carlos Rodriguez',
                birthDate: new Date('1995-02-05'),
                email: 'carlosrodriguez@gmail.com',
                phone: '+503 7700-6000',
                address: 'Colonia San Jose, San Salvador, El Salvador',
                chronicDiseases: 'Asma',
                allergies: 'Ibuprofeno',
                bloodType: 'B+'
            },
        ];

        for (const data of patients) {
            const exists = await this.patientRepository.findOne({ where: { email: data.email } });

            if (!exists) {
                const patient = this.patientRepository.create({...data, registeredBy: user});
                await this.patientRepository.save(patient);
            }

        }
    }
}
