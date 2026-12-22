import { PrescriptionStatus } from '@prisma/client';

/** Sent with every prescription response. The mobile app shows it on every screen. */
export const PRESCRIPTION_DISCLAIMER =
  'Community reading only. NOT medical advice. Confirm with your doctor or pharmacist before acting on this.';

/**
 * Stored and returned as a reading's verifiedBy. Nothing about the verifying
 * device is kept or shown.
 */
export const COMMUNITY_VERIFIER = 'community';

/** Upload limit, checked by multer before the image is decoded. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Decoding limit, so a small file cannot expand into a huge bitmap. */
export const MAX_INPUT_PIXELS = 40_000_000;

/** Longest side of the stored image. */
export const MAX_IMAGE_EDGE = 1600;

export const JPEG_QUALITY = 80;

export const ALLOWED_UPLOAD_MIME_TYPES = ['image/jpeg', 'image/png'] as const;

/** Uploads per IP per hour. UPLOAD_RATE_LIMIT overrides it (the e2e suite raises it). */
export const UPLOAD_RATE_TTL_MS = 60 * 60 * 1000;
export const uploadRateLimit = (): number =>
  Number(process.env.UPLOAD_RATE_LIMIT) || 10;

/**
 * Statuses the public sees. REJECTED and ARCHIVED prescriptions drop out of
 * the feed, the detail and the image endpoints, but stay in the admin queue.
 */
export const VISIBLE_STATUSES: PrescriptionStatus[] = [
  PrescriptionStatus.PENDING,
  PrescriptionStatus.VERIFIED,
];

/** How many readings the detail endpoint includes, best first. */
export const DETAIL_TRANSCRIPTION_LIMIT = 5;
