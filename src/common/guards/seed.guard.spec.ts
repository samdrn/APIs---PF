import { ForbiddenException } from '@nestjs/common';

import { SeedGuard } from './seed.guard';

describe('SeedGuard', () => {
  function contextWithSecret(secret?: string) {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          header: (name: string) =>
            name === 'x-seed-secret' ? secret : undefined,
        }),
      }),
    } as any;
  }

  it('permite seed con secreto configurado o fallback de desarrollo', () => {
    const configuredGuard = new SeedGuard({
      get: jest.fn((key: string) =>
        key === 'SEED_SECRET' ? 'secret-configurado' : 'development',
      ),
    } as any);

    expect(
      configuredGuard.canActivate(contextWithSecret('secret-configurado')),
    ).toBe(true);

    const fallbackGuard = new SeedGuard({
      get: jest.fn((key: string) =>
        key === 'NODE_ENV' ? 'development' : undefined,
      ),
    } as any);

    expect(
      fallbackGuard.canActivate(contextWithSecret('dev-seed-secret')),
    ).toBe(true);
  });

  it('rechaza seed en produccion sin secreto o con secreto incorrecto', () => {
    const productionGuard = new SeedGuard({
      get: jest.fn((key: string) =>
        key === 'NODE_ENV' ? 'production' : undefined,
      ),
    } as any);

    expect(() =>
      productionGuard.canActivate(contextWithSecret('dev-seed-secret')),
    ).toThrow(ForbiddenException);

    const configuredGuard = new SeedGuard({
      get: jest.fn((key: string) =>
        key === 'SEED_SECRET' ? 'secret-configurado' : 'development',
      ),
    } as any);

    expect(() =>
      configuredGuard.canActivate(contextWithSecret('malo')),
    ).toThrow(ForbiddenException);
  });
});
