import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MaxLength,
} from 'class-validator';

export class CreatePrescriptionItemDto {
  @ApiProperty({
    example: 'uuid-del-medicamento',
    description: 'ID del medicamento del inventario',
  })
  @IsUUID()
  @IsNotEmpty()
  medicationId: string;

  @ApiProperty({ example: 20, description: 'Cantidad a recetar' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: '500mg', description: 'Dosis' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  dosage: string;

  @ApiProperty({ example: 'Cada 8 horas', description: 'Frecuencia' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  frequency: string;

  @ApiPropertyOptional({ example: 5, description: 'Duración en días' })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number;

  @ApiPropertyOptional({
    example: 'Tomar después de las comidas',
    description: 'Instrucciones adicionales',
  })
  @IsOptional()
  @IsString()
  instructions?: string;
}
