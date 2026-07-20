import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { MovementType } from '../enums/movement-type.enum';

export class CreateInventoryMovementDto {
  @ApiProperty({ example: 'uuid-del-medicamento' })
  @IsUUID()
  @IsNotEmpty()
  medicationId: string;

  @ApiProperty({
    enum: MovementType,
    example: MovementType.IN,
    description: 'IN = entrada, OUT = salida',
  })
  @IsEnum(MovementType)
  type: MovementType;

  @ApiProperty({ example: 50, description: 'Cantidad a mover (debe ser > 0)' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ example: 'Compra de laboratorio' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({
    example: 'uuid-de-referencia',
    description: 'Opcional: id de receta u otro documento',
  })
  @IsOptional()
  @IsUUID()
  referenceId?: string;
}
