import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { paths } from './paths';
import { BlockedError, FetchFailedError, type PoliteFetcher } from './raw';
import type { Staging } from './staging';

/**
 * Product images: downloaded, resized and kept on local disk only
 * (data/catalog/images/<source>/<brand-slug>/<sha1>.jpg). Nothing here goes
 * to Postgres, and Medicine.imageUrl stays null until there is a CDN.
 */

export const MAX_SIDE = 800;
export const JPEG_QUALITY = 80;

/**
 * Image URLs that are not a product image: Dawaai renders products without a
 * photo as ".../800/.webp" (no file name). Those are never downloaded.
 */
export function isPlaceholderImage(url: string | null | undefined): boolean {
  if (!url) return true;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return true;
  }
  const file = u.pathname.split('/').pop() ?? '';
  return /^\.[a-z0-9]+$/i.test(file) || file === '' || /placeholder|no[-_]?image|default/i.test(file);
}

/** "Panadol Extra 500" → "panadol-extra-500". */
export function brandSlug(brand: string | null | undefined): string {
  const slug = (brand ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'unknown';
}

export function sha1(bytes: Buffer): string {
  return crypto.createHash('sha1').update(bytes).digest('hex');
}

/** Longest side at most 800 px (never enlarged), JPEG q80, white behind transparency. */
export async function toJpeg(bytes: Buffer): Promise<Buffer> {
  return sharp(bytes)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer();
}

export interface ImageOutcome {
  url: string;
  status: 'saved' | 'duplicate' | 'already' | 'placeholder' | 'failed';
  localPath: string | null;
  sha1: string | null;
  error: string | null;
}

interface DownloadRow {
  local_path: string | null;
  sha1: string | null;
  error: string | null;
}

/**
 * Downloads one image (once per URL; a URL already downloaded is skipped),
 * converts it, and stores it under its sha1. Two products with the same image
 * bytes share one file. Any failure, a 403 included, is recorded and returned
 * as 'failed', and the URL is never retried: an image bucket answers 403 for a
 * file that doesn't exist. The crawl decides when an image host is refusing
 * us (see pharmacy.ts).
 */
export async function downloadImage(
  db: Staging,
  fetcher: PoliteFetcher,
  opts: { url: string; source: string; brand: string | null; recordId: number | null; medicineId: number | null },
): Promise<ImageOutcome> {
  const { url, source } = opts;
  if (isPlaceholderImage(url)) return { url, status: 'placeholder', localPath: null, sha1: null, error: null };

  const done = db
    .prepare('SELECT local_path, sha1, error FROM image_downloads WHERE url = ?')
    .get(url) as DownloadRow | undefined;
  if (done && done.local_path) {
    return { url, status: 'already', localPath: done.local_path, sha1: done.sha1, error: null };
  }
  if (done) return { url, status: 'failed', localPath: null, sha1: done.sha1, error: done.error }; // never retried

  const record = (fields: {
    localPath: string | null;
    sha1: string | null;
    bytes: number | null;
    stored: number | null;
    status: number | null;
    error: string | null;
  }) =>
    db
      .prepare(
        `INSERT INTO image_downloads (url, source, record_id, medicine_id, local_path, sha1, bytes,
           stored_bytes, status, error, downloaded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (url) DO UPDATE SET local_path = excluded.local_path, sha1 = excluded.sha1,
           bytes = excluded.bytes, stored_bytes = excluded.stored_bytes, status = excluded.status,
           error = excluded.error, downloaded_at = excluded.downloaded_at`,
      )
      .run(
        url,
        source,
        opts.recordId,
        opts.medicineId,
        fields.localPath,
        fields.sha1,
        fields.bytes,
        fields.stored,
        fields.status,
        fields.error,
        new Date().toISOString(),
      );

  let res;
  try {
    res = await fetcher.getBytes(url);
  } catch (err) {
    const msg = err instanceof BlockedError ? 'HTTP 403' : err instanceof Error ? err.message : String(err);
    const status = err instanceof BlockedError ? 403 : err instanceof FetchFailedError ? err.status : null;
    record({ localPath: null, sha1: null, bytes: null, stored: null, status, error: msg });
    return { url, status: 'failed', localPath: null, sha1: null, error: msg };
  }
  if (res.status !== 200) {
    const msg = `HTTP ${res.status}`;
    record({ localPath: null, sha1: null, bytes: null, stored: null, status: res.status, error: msg });
    return { url, status: 'failed', localPath: null, sha1: null, error: msg };
  }

  const hash = sha1(res.body);
  const same = db
    .prepare('SELECT local_path FROM image_downloads WHERE sha1 = ? AND local_path IS NOT NULL LIMIT 1')
    .get(hash) as { local_path: string } | undefined;
  if (same) {
    record({ localPath: same.local_path, sha1: hash, bytes: res.body.length, stored: 0, status: 200, error: null });
    return { url, status: 'duplicate', localPath: same.local_path, sha1: hash, error: null };
  }

  let jpeg: Buffer;
  try {
    jpeg = await toJpeg(res.body);
  } catch (err) {
    const msg = `not an image: ${err instanceof Error ? err.message : String(err)}`;
    record({ localPath: null, sha1: hash, bytes: res.body.length, stored: null, status: 200, error: msg });
    return { url, status: 'failed', localPath: null, sha1: hash, error: msg };
  }
  const file = path.join(paths.imagesDir(source, brandSlug(opts.brand)), `${hash}.jpg`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, jpeg);
  const rel = path.relative(paths.root(), file).split(path.sep).join('/');
  record({ localPath: rel, sha1: hash, bytes: res.body.length, stored: jpeg.length, status: 200, error: null });
  return { url, status: 'saved', localPath: rel, sha1: hash, error: null };
}
