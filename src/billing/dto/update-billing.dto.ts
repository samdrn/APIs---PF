import { IsOptional, IsEnum } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { BillingStatus, PaymentType } from '../entities/billing.entity';


export class UpdateBillingDto {

    @ApiProperty({ enum: PaymentType, required: false })
    @IsEnum(PaymentType)
    @IsOptional()
    paymentType?: PaymentType;

    @ApiProperty({ enum: PaymentType, required: false })
    @IsEnum(BillingStatus)
    @IsOptional()
    status?: BillingStatus;

}