import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrescriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TranscriptionSummaryDto } from '../prescriptions/dto/prescription-response.dto';
import {
  COMMUNITY_VERIFIER,
  PRESCRIPTION_DISCLAIMER,
  VISIBLE_STATUSES,
} from '../prescriptions/prescription.constants';
import {
  PRESCRIPTION_SUMMARY_SELECT,
  TRANSCRIPTION_INCLUDE,
  isSameDevice,
  toPrescriptionSummary,
  toTranscriptionSummary,
} from '../prescriptions/prescription.mappers';
import { notFound as prescriptionNotFound } from '../prescriptions/prescriptions.service';
import {
  CreateTranscriptionDto,
  ListTranscriptionsDto,
} from './dto/transcription-requests.dto';
import {
  TranscriptionListItemDto,
  TranscriptionListResponseDto,
  VerifyResultDto,
  VoteResultDto,
} from './dto/transcription-responses.dto';

function transcriptionNotFound(id: number): NotFoundException {
  return new NotFoundException(`Transcription with id ${id} not found`);
}

@Injectable()
export class TranscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Readings of a rejected or archived prescription are as hidden as it is. */
  private async assertVisiblePrescription(id: number): Promise<void> {
    const found = await this.prisma.prescription.findFirst({
      where: { id, status: { in: VISIBLE_STATUSES } },
      select: { id: true },
    });
    if (!found) throw prescriptionNotFound(id);
  }

  async create(
    prescriptionId: number,
    deviceId: string,
    dto: CreateTranscriptionDto,
  ): Promise<TranscriptionSummaryDto> {
    await this.assertVisiblePrescription(prescriptionId);

    const medicineIds = dto.medicineIds ?? [];
    if (medicineIds.length > 0) {
      const found = await this.prisma.medicine.findMany({
        where: { id: { in: medicineIds } },
        select: { id: true },
      });
      const known = new Set(found.map((m) => m.id));
      const unknown = medicineIds.filter((id) => !known.has(id));
      if (unknown.length > 0) {
        throw new BadRequestException(
          `Unknown medicine id${unknown.length > 1 ? 's' : ''}: ${unknown.join(', ')}`,
        );
      }
    }

    // The nested create writes the reading and its medicine links in one
    // transaction.
    const created = await this.prisma.prescriptionTranscription.create({
      data: {
        prescriptionId,
        deviceId,
        text: dto.text,
        confidence: dto.confidence,
        medicines: { create: medicineIds.map((medicineId) => ({ medicineId })) },
      },
      include: TRANSCRIPTION_INCLUDE,
    });
    return toTranscriptionSummary(created, deviceId);
  }

  async list(
    prescriptionId: number,
    deviceId: string | undefined,
    dto: ListTranscriptionsDto,
  ): Promise<TranscriptionListResponseDto> {
    await this.assertVisiblePrescription(prescriptionId);

    const orderBy: Prisma.PrescriptionTranscriptionOrderByWithRelationInput[] =
      dto.sort === 'new'
        ? [{ createdAt: 'desc' }, { id: 'desc' }]
        : [{ voteCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }];
    const where = { prescriptionId };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.prescriptionTranscription.findMany({
        where,
        include: {
          ...TRANSCRIPTION_INCLUDE,
          // Only this device's vote. Without a header, match nothing: a valid
          // device id is never empty.
          votes: {
            where: { deviceId: deviceId ?? '' },
            select: { vote: true },
            take: 1,
          },
        },
        orderBy,
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.prescriptionTranscription.count({ where }),
    ]);

    const items = rows.map((row): TranscriptionListItemDto => {
      const vote = row.votes[0]?.vote;
      return {
        ...toTranscriptionSummary(row, deviceId),
        hasMyVote: vote !== undefined,
        myVote: vote === 1 || vote === -1 ? vote : null,
      };
    });
    return {
      items,
      total,
      limit: dto.limit,
      offset: dto.offset,
      hasMore: dto.offset + items.length < total,
      disclaimer: PRESCRIPTION_DISCLAIMER,
    };
  }

  async vote(
    transcriptionId: number,
    deviceId: string,
    vote: 1 | -1,
  ): Promise<VoteResultDto> {
    return this.prisma.$transaction(async (tx) => {
      // Lock the reading so votes on it run one at a time; otherwise two
      // concurrent votes can each sum without the other and store a stale total.
      const locked = await tx.$queryRaw<{ id: number; deviceId: string | null }[]>`
        SELECT t.id, t."deviceId"
        FROM "PrescriptionTranscription" t
        JOIN "Prescription" p ON p.id = t."prescriptionId"
        WHERE t.id = ${transcriptionId}
          AND p.status::text IN (${Prisma.join(VISIBLE_STATUSES)})
        FOR UPDATE OF t`;
      if (locked.length === 0) throw transcriptionNotFound(transcriptionId);
      if (isSameDevice(locked[0].deviceId, deviceId)) {
        throw new ForbiddenException('You cannot vote on a reading you wrote');
      }

      // One vote per device: a repeat vote replaces the earlier one.
      await tx.prescriptionTranscriptionVote.upsert({
        where: { transcriptionId_deviceId: { transcriptionId, deviceId } },
        create: { transcriptionId, deviceId, vote },
        update: { vote },
      });
      const { _sum } = await tx.prescriptionTranscriptionVote.aggregate({
        where: { transcriptionId },
        _sum: { vote: true },
      });
      const voteCount = _sum.vote ?? 0;
      await tx.prescriptionTranscription.update({
        where: { id: transcriptionId },
        data: { voteCount },
      });
      return { transcriptionId, voteCount, myVote: vote };
    });
  }

  /**
   * Marks a reading as the community-verified one for its prescription,
   * replacing any earlier one. A device cannot verify a reading it wrote.
   */
  async verify(
    transcriptionId: number,
    deviceId: string,
  ): Promise<VerifyResultDto> {
    return this.prisma.$transaction(async (tx) => {
      const target = await tx.prescriptionTranscription.findFirst({
        where: {
          id: transcriptionId,
          prescription: { status: { in: VISIBLE_STATUSES } },
        },
        select: { id: true, deviceId: true, prescriptionId: true },
      });
      if (!target) throw transcriptionNotFound(transcriptionId);
      if (isSameDevice(target.deviceId, deviceId)) {
        throw new ForbiddenException('You cannot verify a reading you wrote');
      }

      // Lock the prescription so two verifies on it cannot both win.
      const [current] = await tx.$queryRaw<
        { verifiedTranscriptionId: number | null }[]
      >`
        SELECT "verifiedTranscriptionId"
        FROM "Prescription"
        WHERE id = ${target.prescriptionId}
        FOR UPDATE`;

      // Verifying the reading that is already verified changes nothing, so
      // the first verifier and time stay.
      if (current.verifiedTranscriptionId !== target.id) {
        if (current.verifiedTranscriptionId !== null) {
          await tx.prescriptionTranscription.update({
            where: { id: current.verifiedTranscriptionId },
            data: { verifiedBy: null, verifiedAt: null },
          });
        }
        await tx.prescriptionTranscription.update({
          where: { id: target.id },
          data: { verifiedBy: COMMUNITY_VERIFIER, verifiedAt: new Date() },
        });
        await tx.prescription.update({
          where: { id: target.prescriptionId },
          data: {
            verifiedTranscriptionId: target.id,
            status: PrescriptionStatus.VERIFIED,
          },
        });
      }

      const prescription = await tx.prescription.findUniqueOrThrow({
        where: { id: target.prescriptionId },
        select: PRESCRIPTION_SUMMARY_SELECT,
      });
      const transcription = await tx.prescriptionTranscription.findUniqueOrThrow({
        where: { id: target.id },
        include: TRANSCRIPTION_INCLUDE,
      });
      return {
        prescription: toPrescriptionSummary(prescription),
        transcription: toTranscriptionSummary(transcription, deviceId),
        disclaimer: PRESCRIPTION_DISCLAIMER,
      };
    });
  }
}
