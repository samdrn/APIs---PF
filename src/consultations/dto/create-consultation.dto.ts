import { IsString, IsNotEmpty, IsUUID, IsDateString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultationDto {
  @ApiProperty({ example: 'A00' })
  @IsString()
  @IsNotEmpty()
  diagnostic: string;

  @ApiProperty({
    example:
      'El paciente debe tomar un descanso de 5 minutos por cada 30 minutos que pase utilizando pantallas',
  })
  @IsString()
  @IsNotEmpty()
  comments: string;

  @ApiProperty({ example: '2026-08-01T10:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  suggestedNext: Date;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsNotEmpty()
  appointmentId: string;
}
