import { Min, IsUUID, IsNumber, IsOptional, IsString, IsNotEmpty, IsEnum } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { PaymentType } from '../entities/billing.entity';


export class CreateBillingDto {

    @ApiProperty({example: '550e8400-e29b-41d4-a716-446655440000'})
    @IsUUID()
    @IsNotEmpty()
    consultationId: string;

    @ApiProperty({example: '150.00'})
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiProperty({ enum: PaymentType, example: PaymentType.CASH })
    @IsEnum(PaymentType)
    @IsNotEmpty()
    paymentType: PaymentType;

    @ApiProperty({example: 'Consulta general', required: false})
    @IsString()
    @IsOptional()
    notes?: string;

}