import { IsIn, IsString, IsNotEmpty, IsOptional, IsEmail, IsDateString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export class CreatePatientDto {

    @ApiProperty({example: 'John Doe'})
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @ApiProperty({ example: '2005-01-01' })
    @IsDateString()
    @IsNotEmpty()
    birthDate: Date;

    @ApiProperty({example: 'johndoe@gmail.com'})
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({example: '+503 7000-0000', required: false})
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiProperty({example: 'Calle 123, San Salvador, El Salvador', required: false})
    @IsString()
    @IsOptional()
    address?: string;

    @ApiProperty({example: 'Hipertension Arterial, Diabetes', required: false})
    @IsString()
    @IsOptional()
    chronicDiseases?: string;

    @ApiProperty({ example: 'Penicilina, Ibuprofeno, Mariscos', required: false })
    @IsString()
    @IsOptional()
    allergies?: string;

    @ApiProperty({ example: 'O+', enum: BLOOD_TYPES, required: false })
    @IsIn(BLOOD_TYPES, { message: 'El valor debe ser un tipo de sangre válido de: ' + BLOOD_TYPES.join(', ') })
    @IsOptional()
    bloodType?: string;
}