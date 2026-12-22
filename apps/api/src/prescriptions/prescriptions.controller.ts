import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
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
import { AdminTokenGuard } from '../common/admin-token.guard';
import { ModerationService } from './moderation.service';
import {
  DeletedDto,
  ModeratePrescriptionDto,
  ModerationResultDto,
  OkDto,
  ReportListResponseDto,
  ReportPrescriptionDto,
} from './dto/moderation.dto';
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

const ADMIN_HEADER_DOC = {
  name: 'X-Admin-Token',
  required: true,
  description: 'Must equal the ADMIN_TOKEN environment variable',
};

@ApiTags('prescriptions')
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(
    private readonly svc: PrescriptionsService,
    private readonly moderation: ModerationService,
  ) {}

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

  // Declared before GET :id, which would otherwise take "reports" as an id.
  @Get('reports')
  @UseGuards(AdminTokenGuard)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'Admin: the newest 50 reports with their prescriptions',
    description: 'Includes rejected and archived prescriptions.',
  })
  @ApiHeader(ADMIN_HEADER_DOC)
  @ApiOkResponse({ type: ReportListResponseDto })
  @ApiResponse({ status: 403, description: 'Wrong or missing admin token', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'ADMIN_TOKEN is not set on the server', type: ErrorResponseDto })
  listReports(): Promise<ReportListResponseDto> {
    return this.moderation.listReports();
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

  @Post(':id/report')
  @UseGuards(DeviceIdGuard)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'Report a prescription to the moderators',
    description: 'For example when personal details are visible or it is not a prescription.',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiCreatedResponse({ type: OkDto })
  @ApiResponse({ status: 400, description: 'Validation error', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Not found, rejected or archived', type: ErrorResponseDto })
  report(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
    @Body() dto: ReportPrescriptionDto,
  ): Promise<OkDto> {
    return this.moderation.report(id, deviceId, dto);
  }

  @Delete(':id')
  @UseGuards(DeviceIdGuard)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'Delete your own upload',
    description: 'Only the device that uploaded it. Removes the image, readings and comments too.',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiOkResponse({ type: DeletedDto })
  @ApiResponse({ status: 403, description: 'Uploaded by another device', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Not found', type: ErrorResponseDto })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
  ): Promise<DeletedDto> {
    return this.moderation.deleteOwn(id, deviceId);
  }

  @Post(':id/moderate')
  @HttpCode(200)
  @UseGuards(AdminTokenGuard)
  @ApiProduces('application/json')
  @ApiOperation({ summary: 'Admin: approve, reject or archive a prescription' })
  @ApiParam({ name: 'id', type: Number })
  @ApiHeader(ADMIN_HEADER_DOC)
  @ApiOkResponse({ type: ModerationResultDto })
  @ApiResponse({ status: 403, description: 'Wrong or missing admin token', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Not found', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'ADMIN_TOKEN is not set on the server', type: ErrorResponseDto })
  moderate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModeratePrescriptionDto,
  ): Promise<ModerationResultDto> {
    return this.moderation.moderate(id, dto);
  }
}
