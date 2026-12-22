import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';
import type { Request } from 'express';

export const ADMIN_TOKEN_HEADER = 'x-admin-token';

/** Hash first so both sides have the same length for timingSafeEqual. */
function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

/**
 * Lets a request through only when X-Admin-Token equals the ADMIN_TOKEN env
 * var. With no ADMIN_TOKEN set the endpoints refuse everyone with 500, so a
 * missing variable can never mean "open to all".
 */
@Injectable()
export class AdminTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.ADMIN_TOKEN;
    if (!expected) {
      throw new InternalServerErrorException('Admin moderation not configured');
    }
    const req = context.switchToHttp().getRequest<Request>();
    const raw = req.headers[ADMIN_TOKEN_HEADER];
    const given = Array.isArray(raw) ? raw[0] : raw;
    if (
      typeof given !== 'string' ||
      !timingSafeEqual(digest(given), digest(expected))
    ) {
      throw new ForbiddenException('Invalid admin token');
    }
    return true;
  }
}
