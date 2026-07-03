import { IsIn, IsString, IsNotEmpty, IsOptional, IsEmail, IsDateString, IsBoolean } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export class UpdatePatientDto {

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    fullName?: string;

    @ApiProperty({ required: false })
    @IsDateString()
    @IsOptional()
    birthDate?: Date;

    @ApiProperty({ required: false })
    @IsEmail()
    @IsOptional()
    email?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    chronicDiseases?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    allergies?: string;

    @ApiProperty({ enum: BLOOD_TYPES, required: false })
    @IsIn(BLOOD_TYPES, { message: 'El valor debe ser un tipo de sangre válido de: ' + BLOOD_TYPES.join(', ') })
    @IsOptional()
    bloodType?: string;

    @ApiProperty({ required: false })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}