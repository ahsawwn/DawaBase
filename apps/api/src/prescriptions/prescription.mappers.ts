import { Prisma } from '@prisma/client';
import { COMMUNITY_VERIFIER } from './prescription.constants';
import {
  PrescriptionSummaryDto,
  TranscriptionSummaryDto,
} from './dto/prescription-response.dto';

/** Medicines linked to a reading, in the order they were linked. */
export const TRANSCRIPTION_INCLUDE = {
  medicines: {
    orderBy: { id: 'asc' },
    include: {
      medicine: {
        select: {
          id: true,
          name: true,
          strength: true,
          dosageForm: true,
          verified: true,
        },
      },
    },
  },
} satisfies Prisma.PrescriptionTranscriptionInclude;

export type TranscriptionWithMedicines = Prisma.PrescriptionTranscriptionGetPayload<{
  include: typeof TRANSCRIPTION_INCLUDE;
}>;

/** Feed fields only: the image relation gives its size, never its bytes. */
export const PRESCRIPTION_SUMMARY_SELECT = {
  id: true,
  status: true,
  city: true,
  notes: true,
  verifiedTranscriptionId: true,
  createdAt: true,
  image: { select: { width: true, height: true } },
  _count: { select: { transcriptions: true } },
} satisfies Prisma.PrescriptionSelect;

export type PrescriptionSummaryRow = Prisma.PrescriptionGetPayload<{
  select: typeof PRESCRIPTION_SUMMARY_SELECT;
}>;

/** True only when both ids are known and equal; a missing header owns nothing. */
export function isSameDevice(
  owner: string | null | undefined,
  requester: string | undefined,
): boolean {
  return !!owner && !!requester && owner === requester;
}

export function toTranscriptionSummary(
  t: TranscriptionWithMedicines,
  deviceId: string | undefined,
): TranscriptionSummaryDto {
  return {
    id: t.id,
    text: t.text,
    confidence: t.confidence,
    voteCount: t.voteCount,
    // Rows verified before the label was fixed hold a device-id prefix.
    verifiedBy: t.verifiedAt ? COMMUNITY_VERIFIER : null,
    verifiedAt: t.verifiedAt,
    medicines: t.medicines.map((link) => link.medicine),
    isMine: isSameDevice(t.deviceId, deviceId),
    createdAt: t.createdAt,
  };
}

export function toPrescriptionSummary(
  p: PrescriptionSummaryRow,
): PrescriptionSummaryDto {
  return {
    id: p.id,
    status: p.status,
    city: p.city,
    notes: p.notes,
    imageWidth: p.image?.width ?? null,
    imageHeight: p.image?.height ?? null,
    transcriptionCount: p._count.transcriptions,
    hasVerifiedReading: p.verifiedTranscriptionId !== null,
    createdAt: p.createdAt,
  };
}
