import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class SeedGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const configuredSecret = this.configService.get<string>('SEED_SECRET');
    const nodeEnv = this.configService.get<string>('NODE_ENV');

    if (!configuredSecret && nodeEnv === 'production') {
      throw new ForbiddenException('Seed deshabilitado en produccion');
    }

    const expectedSecret = configuredSecret ?? 'dev-seed-secret';
    const providedSecret = request.header('x-seed-secret');

    if (providedSecret !== expectedSecret) {
      throw new ForbiddenException('Seed secret invalido');
    }

    return true;
  }
}
