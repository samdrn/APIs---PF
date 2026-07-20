import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreatePrescriptionItemDto } from './create-prescription-item.dto';

export class CreatePrescriptionDto {
  @ApiProperty({
    example: 'uuid-de-la-consulta',
    description: 'ID de la consulta a la que pertenece la receta',
  })
  @IsUUID()
  @IsNotEmpty()
  consultationId: string;

  @ApiPropertyOptional({
    example: 'Tomar con alimentos. No combinar con alcohol.',
    description: 'Notas generales de la receta',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: [CreatePrescriptionItemDto],
    description: 'Lista de medicamentos de la receta',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePrescriptionItemDto)
  items: CreatePrescriptionItemDto[];
}
