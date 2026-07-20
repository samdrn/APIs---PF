import { Controller, Post, UseGuards } from '@nestjs/common';

import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SeedGuard } from '../common/guards/seed.guard';
import { SeedService } from './seed.service';

@ApiTags('Datos iniciales')
@UseGuards(SeedGuard)
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @ApiHeader({
    name: 'x-seed-secret',
    required: true,
    description: 'Use SEED_SECRET o dev-seed-secret en desarrollo',
  })
  @ApiOperation({
    summary: 'Inicializar datos del sistema',
  })
  executeSeed() {
    return this.seedService.executeSeed();
  }
}
