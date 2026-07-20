import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class AdjustStockDto {
  @ApiProperty({ example: 100, description: 'Nueva cantidad de stock' })
  @IsInt()
  @Min(0)
  newStock: number;

  @ApiPropertyOptional({ example: 'Ajuste por inventario físico' })
  @IsOptional()
  @IsString()
  reason?: string;
}
