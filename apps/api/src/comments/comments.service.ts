import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  PRESCRIPTION_DISCLAIMER,
  VISIBLE_STATUSES,
} from '../prescriptions/prescription.constants';
import { isSameDevice } from '../prescriptions/prescription.mappers';
import { notFound } from '../prescriptions/prescriptions.service';
import {
  CommentDto,
  CommentListResponseDto,
  CreateCommentDto,
  ListCommentsDto,
} from './dto/comments.dto';

const COMMENT_SELECT = {
  id: true,
  text: true,
  deviceId: true,
  createdAt: true,
} as const;

function toComment(
  c: { id: number; text: string; deviceId: string | null; createdAt: Date },
  deviceId: string | undefined,
): CommentDto {
  return {
    id: c.id,
    text: c.text,
    isMine: isSameDevice(c.deviceId, deviceId),
    createdAt: c.createdAt,
  };
}

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertVisiblePrescription(id: number): Promise<void> {
    const found = await this.prisma.prescription.findFirst({
      where: { id, status: { in: VISIBLE_STATUSES } },
      select: { id: true },
    });
    if (!found) throw notFound(id);
  }

  async create(
    prescriptionId: number,
    deviceId: string,
    dto: CreateCommentDto,
  ): Promise<CommentDto> {
    await this.assertVisiblePrescription(prescriptionId);
    const comment = await this.prisma.prescriptionComment.create({
      data: { prescriptionId, deviceId, text: dto.text },
      select: COMMENT_SELECT,
    });
    return toComment(comment, deviceId);
  }

  async list(
    prescriptionId: number,
    deviceId: string | undefined,
    dto: ListCommentsDto,
  ): Promise<CommentListResponseDto> {
    await this.assertVisiblePrescription(prescriptionId);
    const where = { prescriptionId };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.prescriptionComment.findMany({
        where,
        select: COMMENT_SELECT,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.prescriptionComment.count({ where }),
    ]);
    const items = rows.map((c) => toComment(c, deviceId));
    return {
      items,
      total,
      limit: dto.limit,
      offset: dto.offset,
      hasMore: dto.offset + items.length < total,
      disclaimer: PRESCRIPTION_DISCLAIMER,
    };
  }
}
