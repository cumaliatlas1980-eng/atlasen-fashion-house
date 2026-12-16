import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class SameOriginMutationGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;
    const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    const forwardedHostHeader = request.headers['x-forwarded-host'];
    const forwardedProtoHeader = request.headers['x-forwarded-proto'];
    const firstHeader = (value: string | string[] | undefined): string => {
      const raw = Array.isArray(value) ? value[0] : value;
      return typeof raw === 'string' ? raw.split(',')[0].trim() : '';
    };
    const requestHost = firstHeader(forwardedHostHeader) || request.get('host') || '';
    const requestProtocol = firstHeader(forwardedProtoHeader) || request.protocol || '';
    let matchesRequestOrigin = false;

    if (typeof origin === 'string' && requestHost && requestProtocol) {
      try {
        const supplied = new URL(origin);
        matchesRequestOrigin = supplied.host.toLowerCase() === requestHost.toLowerCase()
          && supplied.protocol === `${requestProtocol.replace(/:$/, '')}:`;
      } catch {
        matchesRequestOrigin = false;
      }
    }

    if (typeof origin !== 'string' || (!allowedOrigins.includes(origin) && !matchesRequestOrigin)) {
      throw new ForbiddenException('A trusted browser origin is required for this operation');
    }

    return true;
  }
}
