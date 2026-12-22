import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { PrescriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  DeletedDto,
  ModeratePrescriptionDto,
  ModerationResultDto,
  OkDto,
  ReportListResponseDto,
  ReportPrescriptionDto,
} from './dto/moderation.dto';
import { VISIBLE_STATUSES } from './prescription.constants';
import {
  PRESCRIPTION_SUMMARY_SELECT,
  isSameDevice,
  toPrescriptionSummary,
} from './prescription.mappers';
import { notFound } from './prescriptions.service';

const REPORT_LIST_LIMIT = 50;

@Injectable()
export class ModerationService {
  private readonly logger = new Logger('Moderation');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  /**
   * The feed is cached for 30 seconds by URL. After a delete or a moderation
   * the whole cache is cleared, so the removed prescription leaves the feed at
   * once. Both are rare, so losing the other cached responses costs little.
   */
  private async clearCache(): Promise<void> {
    await this.cache.reset();
  }

  async report(
    prescriptionId: number,
    deviceId: string,
    dto: ReportPrescriptionDto,
  ): Promise<OkDto> {
    const found = await this.prisma.prescription.findFirst({
      where: { id: prescriptionId, status: { in: VISIBLE_STATUSES } },
      select: { id: true },
    });
    if (!found) throw notFound(prescriptionId);
    await this.prisma.prescriptionReport.create({
      data: { prescriptionId, deviceId, reason: dto.reason },
    });
    return { ok: true };
  }

  /**
   * The uploader can delete whatever its status, including after a moderator
   * hid it: taking down your own photo should never depend on someone else.
   */
  async deleteOwn(prescriptionId: number, deviceId: string): Promise<DeletedDto> {
    const found = await this.prisma.prescription.findUnique({
      where: { id: prescriptionId },
      select: { id: true, deviceId: true },
    });
    if (!found) throw notFound(prescriptionId);
    if (!isSameDevice(found.deviceId, deviceId)) {
      throw new ForbiddenException(
        'Only the device that uploaded this prescription can delete it',
      );
    }
    // The image, readings, votes, medicine links, comments and reports go
    // with it (ON DELETE CASCADE).
    await this.prisma.prescription.delete({ where: { id: prescriptionId } });
    await this.clearCache();
    return { ok: true, deletedId: prescriptionId };
  }

  /** Admin only. Works on every status, hidden ones included. */
  async moderate(
    prescriptionId: number,
    dto: ModeratePrescriptionDto,
  ): Promise<ModerationResultDto> {
    const found = await this.prisma.prescription.findUnique({
      where: { id: prescriptionId },
      select: { id: true, status: true, verifiedTranscriptionId: true },
    });
    if (!found) throw notFound(prescriptionId);

    const status: PrescriptionStatus =
      dto.action === 'reject'
        ? PrescriptionStatus.REJECTED
        : dto.action === 'archive'
          ? PrescriptionStatus.ARCHIVED
          : found.verifiedTranscriptionId !== null
            ? PrescriptionStatus.VERIFIED
            : PrescriptionStatus.PENDING;

    await this.prisma.prescription.update({
      where: { id: prescriptionId },
      data: { status },
    });
    await this.clearCache();

    // There is no column for the reason, so the server log is the record.
    this.logger.log(
      `prescription ${prescriptionId}: ${dto.action}, ${found.status} -> ${status}` +
        (dto.reason ? ` (reason: ${JSON.stringify(dto.reason)})` : ''),
    );
    return { ok: true, id: prescriptionId, previousStatus: found.status, status };
  }

  /** Admin only. Newest reports first, with every status, hidden ones included. */
  async listReports(): Promise<ReportListResponseDto> {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.prescriptionReport.findMany({
        select: {
          id: true,
          reason: true,
          createdAt: true,
          prescription: { select: PRESCRIPTION_SUMMARY_SELECT },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: REPORT_LIST_LIMIT,
      }),
      this.prisma.prescriptionReport.count(),
    ]);
    return {
      items: rows.map((r) => ({
        id: r.id,
        reason: r.reason,
        createdAt: r.createdAt,
        prescription: toPrescriptionSummary(r.prescription),
      })),
      total,
      limit: REPORT_LIST_LIMIT,
    };
  }
}
