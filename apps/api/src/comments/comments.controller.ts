import {
  Body,
  Controller,
  Get,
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
import { CommentsService } from './comments.service';
import {
  CommentDto,
  CommentListResponseDto,
  CreateCommentDto,
  ListCommentsDto,
} from './dto/comments.dto';

const DEVICE_HEADER_DOC = {
  name: 'X-Device-Id',
  description: 'Anonymous id of the app install (8-128 chars: letters, digits, . _ -)',
};

// Not cached: isMine depends on the X-Device-Id header.
@ApiTags('prescriptions')
@ApiProduces('application/json')
@Controller('prescriptions/:id/comments')
export class CommentsController {
  constructor(private readonly svc: CommentsService) {}

  @Post()
  @UseGuards(DeviceIdGuard)
  @ApiOperation({ summary: 'Comment on a prescription' })
  @ApiParam({ name: 'id', type: Number, description: 'Prescription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: true })
  @ApiCreatedResponse({ type: CommentDto })
  @ApiResponse({ status: 400, description: 'Validation error', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Prescription not found', type: ErrorResponseDto })
  create(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentDto> {
    return this.svc.create(id, deviceId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List comments on a prescription, oldest first' })
  @ApiParam({ name: 'id', type: Number, description: 'Prescription id' })
  @ApiHeader({ ...DEVICE_HEADER_DOC, required: false })
  @ApiOkResponse({ type: CommentListResponseDto })
  @ApiResponse({ status: 404, description: 'Prescription not found', type: ErrorResponseDto })
  list(
    @Param('id', ParseIntPipe) id: number,
    @DeviceId() deviceId: string | undefined,
    @Query() dto: ListCommentsDto,
  ): Promise<CommentListResponseDto> {
    return this.svc.list(id, deviceId, dto);
  }
}
