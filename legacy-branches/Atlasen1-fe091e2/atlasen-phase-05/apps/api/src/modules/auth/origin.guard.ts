import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { isSameRequestOrigin } from './proxy-policy';

@Injectable()
export class SameOriginMutationGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;
    const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    const firstHeader = (value: string | string[] | undefined): string => {
      const raw = Array.isArray(value) ? value[0] : value;
      return typeof raw === 'string' ? (raw.split(',').at(0)?.trim() ?? '') : '';
    };
    const requestHost = firstHeader(request.headers['x-forwarded-host']) || request.get('host') || '';
    const requestProtocol = firstHeader(request.headers['x-forwarded-proto']) || request.protocol || '';
    const matchesRequestOrigin = isSameRequestOrigin(origin, requestHost, requestProtocol);

    if (typeof origin !== 'string' || (!allowedOrigins.includes(origin) && !matchesRequestOrigin)) {
      throw new ForbiddenException('A trusted browser origin is required for this operation');
    }

    return true;
  }
}
