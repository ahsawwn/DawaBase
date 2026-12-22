import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import sharp from 'sharp';
import { Observable } from 'rxjs';
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  JPEG_QUALITY,
  MAX_IMAGE_EDGE,
  MAX_INPUT_PIXELS,
  MAX_UPLOAD_BYTES,
} from './prescription.constants';

const MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / (1024 * 1024);

const UploadInterceptorBase = FileInterceptor('image', {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
    fields: 4,
    fieldSize: 16 * 1024,
    parts: 6,
  },
});

/**
 * Reads the `image` multipart field into memory. Multer reports an oversized
 * file as 413; this turns it into the 400 the rest of the validation uses.
 */
@Injectable()
export class PrescriptionUploadInterceptor extends UploadInterceptorBase {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    try {
      return await super.intercept(context, next);
    } catch (err) {
      if (err instanceof PayloadTooLargeException) {
        throw new BadRequestException(
          `Image must be ${MAX_UPLOAD_MB} MB or smaller`,
        );
      }
      throw err;
    }
  }
}

export interface NormalizedImage {
  bytes: Buffer;
  width: number;
  height: number;
  sizeBytes: number;
}

/**
 * Checks the upload and re-encodes it as the JPEG we store:
 * - the declared type must be JPEG or PNG, and so must the actual bytes
 * - EXIF orientation is applied, then all metadata (EXIF, GPS) is dropped,
 *   which sharp does unless asked to keep it
 * - the longest side is capped at 1600 px, transparency goes to white
 */
export async function normalizePrescriptionImage(
  file: Express.Multer.File | undefined,
): Promise<NormalizedImage> {
  if (!file || !file.buffer?.length) {
    throw new BadRequestException(
      'An image file is required in the "image" field',
    );
  }
  if (
    !(ALLOWED_UPLOAD_MIME_TYPES as readonly string[]).includes(file.mimetype)
  ) {
    throw new BadRequestException('Image must be a JPEG or PNG');
  }

  let format: string | undefined;
  try {
    ({ format } = await sharp(file.buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
    }).metadata());
  } catch {
    throw new BadRequestException('Image could not be read as a JPEG or PNG');
  }
  if (format !== 'jpeg' && format !== 'png') {
    throw new BadRequestException('Image must be a JPEG or PNG');
  }

  try {
    const { data, info } = await sharp(file.buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
    })
      .rotate()
      .resize({
        width: MAX_IMAGE_EDGE,
        height: MAX_IMAGE_EDGE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: JPEG_QUALITY })
      .toBuffer({ resolveWithObject: true });
    return {
      bytes: data,
      width: info.width,
      height: info.height,
      sizeBytes: info.size,
    };
  } catch {
    throw new BadRequestException(
      `Image could not be processed; it may be corrupt or larger than ${MAX_INPUT_PIXELS / 1_000_000} megapixels`,
    );
  }
}
