import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { DeviceId, DeviceIdGuard } from '../common/device-id';
import { TranscriptionSummaryDto } from '../prescriptions/dto/prescription-response.dto';
import { TranscriptionsService } from './transcriptions.service';
import {
  CreateTranscriptionDto,
  ListTranscriptionsDto,
  VoteDto,
} from './dto/transcription-requests.dto';
import {
  TranscriptionListResponseDto,
  VerifyResultDto,
  VoteResultDto,
} from './dto/transcription-responses.dto';

const DEVICE_HEADER_DOC = {
  name: 'X-Device-Id',
  description: 'Anonymous id of the app install (8-128 chars: letters, digits, . _ -)',
};

// Nothing here is cached: every response depends on the X-Device-Id header
// (isMine, myVote), and the HTTP cache keys on the URL alone.
@ApiTags('prescriptions')
@ApiProduces('application/json')
@Controller()
export class TranscriptionsController {
  constructor(private readonly svc: TranscriptionsService) {}

  @Post('prescriptions/:id/transcriptions')
  @UseGuards(DeviceIdGuard)
  @ApiOperation({ summary: 'Add a reading of a prescription' })
  @ApiParam({ name: 'id', type: Number, description: 'Prescription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiCreatedResponse({ type: TranscriptionSummaryDto })
  @ApiResponse({ status: 400, description: 'Validation error or unknown medicine id', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Prescription not found', type: ErrorResponseDto })
  create(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
    @Body() dto: CreateTranscriptionDto,
  ): Promise<TranscriptionSummaryDto> {
    return this.svc.create(id, deviceId, dto);
  }

  @Get('prescriptions/:id/transcriptions')
  @ApiOperation({ summary: 'List all readings of a prescription' })
  @ApiParam({ name: 'id', type: Number, description: 'Prescription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: false })
  @ApiOkResponse({ type: TranscriptionListResponseDto })
  @ApiResponse({ status: 404, description: 'Prescription not found', type: ErrorResponseDto })
  list(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string | undefined,
    @Query() dto: ListTranscriptionsDto,
  ): Promise<TranscriptionListResponseDto> {
    return this.svc.list(id, deviceId, dto);
  }

  @Post('transcriptions/:id/vote')
  @HttpCode(200)
  @UseGuards(DeviceIdGuard)
  @ApiOperation({
    summary: 'Vote a reading up (1) or down (-1)',
    description:
      'One vote per device; voting again replaces the earlier vote. ' +
      'A device cannot vote on a reading it wrote.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Transcription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiOkResponse({ type: VoteResultDto })
  @ApiResponse({ status: 403, description: 'The reading was written by this device', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Transcription not found', type: ErrorResponseDto })
  vote(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
    @Body() dto: VoteDto,
  ): Promise<VoteResultDto> {
    return this.svc.vote(id, deviceId, dto.vote);
  }

  @Post('transcriptions/:id/verify')
  @HttpCode(200)
  @UseGuards(DeviceIdGuard)
  @ApiOperation({
    summary: 'Mark a reading as the verified one for its prescription',
    description:
      'A person does this, never the server. It replaces any earlier verified ' +
      'reading. A device cannot verify a reading it wrote.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'Transcription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiOkResponse({ type: VerifyResultDto })
  @ApiResponse({ status: 403, description: 'The reading was written by this device', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Transcription not found', type: ErrorResponseDto })
  verify(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
  ): Promise<VerifyResultDto> {
    return this.svc.verify(id, deviceId);
  }
}
