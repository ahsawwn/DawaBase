import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'Unexpected error';
    let details: unknown = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      // Exceptions created with a plain string (ThrottlerException, for one)
      // carry no `error` name, so name the code after the status instead.
      code = HttpStatus[status] ?? `HTTP_${status}`;
      const response = exception.getResponse();
      if (typeof response === 'string') {
        message = response;
      } else if (response && typeof response === 'object') {
        const r = response as Record<string, unknown>;
        message = (r.message as string) ?? 'Error';
        if (Array.isArray(r.message)) {
          message = 'Validation failed';
          details = r.message;
        }
        code =
          (r.error as string)?.toUpperCase().replace(/\s+/g, '_') ?? code;
      }
    }

    res.status(status).json({
      error: { code, message, details, status },
      requestId: (req as any).requestId ?? null,
    });
  }
}
