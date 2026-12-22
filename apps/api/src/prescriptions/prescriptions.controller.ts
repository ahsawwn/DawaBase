import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CacheTTL } from '@nestjs/cache-manager';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { DeviceId, DeviceIdGuard } from '../common/device-id';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { ListPrescriptionsDto } from './dto/list-prescriptions.dto';
import {
  CreatedPrescriptionDto,
  PrescriptionDetailDto,
  PrescriptionListResponseDto,
} from './dto/prescription-response.dto';
import { PrescriptionUploadInterceptor } from './prescription-image';
import {
  MAX_UPLOAD_BYTES,
  UPLOAD_RATE_TTL_MS,
  uploadRateLimit,
} from './prescription.constants';

const DEVICE_HEADER_DOC = {
  name: 'X-Device-Id',
  description: 'Anonymous id of the app install (8-128 chars: letters, digits, . _ -)',
};

@ApiTags('prescriptions')
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly svc: PrescriptionsService) {}

  @Post()
  @UseGuards(DeviceIdGuard)
  @Throttle({ default: { limit: uploadRateLimit, ttl: UPLOAD_RATE_TTL_MS } })
  @UseInterceptors(PrescriptionUploadInterceptor)
  @ApiOperation({
    summary: 'Upload a prescription photo for the community to read',
    description:
      'JPEG or PNG, at most 5 MB. Stored as a JPEG of at most 1600 px a side, ' +
      'upright, with EXIF and GPS metadata removed. The uploader must crop or ' +
      'blur the patient name, CNIC and other personal details first. ' +
      'Limited to 10 uploads per hour per IP.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: `JPEG or PNG, at most ${MAX_UPLOAD_BYTES} bytes`,
        },
        city: { type: 'string', maxLength: 100, example: 'Karachi' },
        notes: { type: 'string', maxLength: 1000 },
      },
    },
  })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiCreatedResponse({ type: CreatedPrescriptionDto })
  @ApiResponse({
    status: 400,
    description: 'Missing X-Device-Id, or a missing, oversized or non-image file',
    type: ErrorResponseDto,
  })
  @ApiResponse({ status: 429, description: 'Upload limit reached', type: ErrorResponseDto })
  create(
    @DeviceId() deviceId: string,
    @Body() dto: CreatePrescriptionDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<CreatedPrescriptionDto> {
    return this.svc.create(deviceId, dto, file);
  }

  // Safe to cache by URL: the feed carries nothing that depends on the device.
  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @CacheTTL(30_000)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'List prescriptions, newest first',
    description: 'Cached for 30 seconds, so a new upload can take that long to appear.',
  })
  @ApiOkResponse({ type: PrescriptionListResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error', type: ErrorResponseDto })
  list(@Query() dto: ListPrescriptionsDto): Promise<PrescriptionListResponseDto> {
    return this.svc.list(dto);
  }

  // Not cached: isMine depends on the X-Device-Id header, not on the URL.
  @Get(':id')
  @ApiProduces('application/json')
  @ApiOperation({ summary: 'Get a prescription with its best readings' })
  @ApiParam({ name: 'id', type: Number })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: false })
  @ApiOkResponse({ type: PrescriptionDetailDto })
  @ApiResponse({ status: 404, description: 'Not found, rejected or archived', type: ErrorResponseDto })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string | undefined,
  ): Promise<PrescriptionDetailDto> {
    return this.svc.findById(id, deviceId);
  }

  @Get(':id/image')
  @ApiProduces('image/jpeg')
  @ApiOperation({ summary: 'Get the prescription image (JPEG)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'JPEG bytes', schema: { type: 'string', format: 'binary' } })
  @ApiResponse({ status: 404, description: 'Not found, rejected or archived', type: ErrorResponseDto })
  async image(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ): Promise<void> {
    const { bytes, contentType } = await this.svc.getImage(id);
    res.set({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    });
    res.send(bytes);
  }
}
