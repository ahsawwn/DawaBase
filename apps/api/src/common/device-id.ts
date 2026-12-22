import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  createParamDecorator,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * The anonymous device id the mobile app sends on every write. It is not
 * authentication, only a way to say "the same install did this" (votes,
 * delete-own). It is never returned in a response: responses carry `isMine`.
 */
export const DEVICE_ID_HEADER = 'x-device-id';

const DEVICE_ID_PATTERN = /^[A-Za-z0-9._-]{8,128}$/;

function rawHeader(req: Request): string | undefined {
  const raw = req.headers[DEVICE_ID_HEADER];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' ? value.trim() : undefined;
}

/** The request's device id, or undefined when it is missing or malformed. */
export function readDeviceId(req: Request): string | undefined {
  const value = rawHeader(req);
  return value && DEVICE_ID_PATTERN.test(value) ? value : undefined;
}

/**
 * Rejects the request with 400 unless it carries a well-formed X-Device-Id.
 * A guard, not a pipe, so it runs before the upload interceptor reads a
 * 5 MB body for a request that is going to fail anyway.
 */
@Injectable()
export class DeviceIdGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const value = rawHeader(req);
    if (!value) {
      throw new BadRequestException('X-Device-Id header is required');
    }
    if (!DEVICE_ID_PATTERN.test(value)) {
      throw new BadRequestException(
        'X-Device-Id must be 8-128 characters: letters, digits, dot, underscore or hyphen',
      );
    }
    return true;
  }
}

/** Injects the device id; undefined when the header is absent or malformed. */
export const DeviceId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string | undefined =>
    readDeviceId(context.switchToHttp().getRequest<Request>()),
);
