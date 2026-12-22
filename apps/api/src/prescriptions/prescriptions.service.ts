import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { ListPrescriptionsDto } from './dto/list-prescriptions.dto';
import {
  CreatedPrescriptionDto,
  PrescriptionDetailDto,
  PrescriptionListResponseDto,
} from './dto/prescription-response.dto';
import { normalizePrescriptionImage } from './prescription-image';
import {
  DETAIL_TRANSCRIPTION_LIMIT,
  PRESCRIPTION_DISCLAIMER,
  VISIBLE_STATUSES,
} from './prescription.constants';
import {
  PRESCRIPTION_SUMMARY_SELECT,
  TRANSCRIPTION_INCLUDE,
  isSameDevice,
  toPrescriptionSummary,
  toTranscriptionSummary,
} from './prescription.mappers';

@Injectable()
export class PrescriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    deviceId: string,
    dto: CreatePrescriptionDto,
    file: Express.Multer.File | undefined,
  ): Promise<CreatedPrescriptionDto> {
    const image = await normalizePrescriptionImage(file);

    // One nested create: Prisma writes the prescription and its image in a
    // single transaction, so there is never a prescription without an image.
    const created = await this.prisma.prescription.create({
      data: {
        deviceId,
        city: dto.city,
        notes: dto.notes,
        image: {
          create: {
            bytes: image.bytes,
            contentType: 'image/jpeg',
            width: image.width,
            height: image.height,
            sizeBytes: image.sizeBytes,
          },
        },
      },
      select: { id: true, status: true, createdAt: true },
    });

    return {
      id: created.id,
      status: created.status,
      disclaimer: PRESCRIPTION_DISCLAIMER,
      createdAt: created.createdAt,
    };
  }

  async list(dto: ListPrescriptionsDto): Promise<PrescriptionListResponseDto> {
    const where: Prisma.PrescriptionWhereInput = {
      status: dto.status ?? { in: VISIBLE_STATUSES },
    };
    if (dto.city) where.city = { equals: dto.city, mode: 'insensitive' };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.prescription.findMany({
        where,
        select: PRESCRIPTION_SUMMARY_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.prescription.count({ where }),
    ]);

    const items = rows.map(toPrescriptionSummary);
    return {
      items,
      total,
      limit: dto.limit,
      offset: dto.offset,
      hasMore: dto.offset + items.length < total,
      disclaimer: PRESCRIPTION_DISCLAIMER,
    };
  }

  async findById(
    id: number,
    deviceId: string | undefined,
  ): Promise<PrescriptionDetailDto> {
    const p = await this.prisma.prescription.findFirst({
      where: { id, status: { in: VISIBLE_STATUSES } },
      select: {
        id: true,
        status: true,
        city: true,
        notes: true,
        deviceId: true,
        createdAt: true,
        updatedAt: true,
        image: { select: { width: true, height: true, sizeBytes: true } },
        verifiedTranscription: { include: TRANSCRIPTION_INCLUDE },
        transcriptions: {
          include: TRANSCRIPTION_INCLUDE,
          orderBy: [{ voteCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
          take: DETAIL_TRANSCRIPTION_LIMIT,
        },
        _count: { select: { transcriptions: true, comments: true } },
      },
    });
    if (!p) throw notFound(id);

    return {
      id: p.id,
      status: p.status,
      city: p.city,
      notes: p.notes,
      disclaimer: PRESCRIPTION_DISCLAIMER,
      imageWidth: p.image?.width ?? null,
      imageHeight: p.image?.height ?? null,
      imageSizeBytes: p.image?.sizeBytes ?? null,
      verifiedTranscription: p.verifiedTranscription
        ? toTranscriptionSummary(p.verifiedTranscription, deviceId)
        : null,
      transcriptions: p.transcriptions.map((t) =>
        toTranscriptionSummary(t, deviceId),
      ),
      transcriptionCount: p._count.transcriptions,
      commentsCount: p._count.comments,
      isMine: isSameDevice(p.deviceId, deviceId),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  async getImage(id: number): Promise<{ bytes: Buffer; contentType: string }> {
    const image = await this.prisma.prescriptionImage.findFirst({
      where: {
        prescriptionId: id,
        prescription: { status: { in: VISIBLE_STATUSES } },
      },
      select: { bytes: true, contentType: true },
    });
    if (!image) {
      throw new NotFoundException(`Image for prescription ${id} not found`);
    }
    return { bytes: Buffer.from(image.bytes), contentType: image.contentType };
  }
}

export function notFound(id: number): NotFoundException {
  return new NotFoundException(`Prescription with id ${id} not found`);
}
