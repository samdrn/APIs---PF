import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultationDto {
  @ApiProperty({
    example: 'A00.0',
    description: 'Codigo CIE-10: letra + 2 digitos, con decimal opcional',
    pattern: '^[A-TV-Z][0-9]{2}(?:\\.[0-9A-TV-Z]{1,4})?$',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-TV-Z][0-9]{2}(?:\.[0-9A-TV-Z]{1,4})?$/i, {
    message: 'diagnostic debe ser un codigo CIE-10 valido, ejemplo A00 o A00.0',
  })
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
