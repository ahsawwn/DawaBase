import { findDoseStrengths, findForm, unglue } from '../normalize';
import type { PoliteFetcher } from '../raw';
import { runCli, sitemapLocs, type ParseResult, type PharmacySource } from './pharmacy';

/**
 * DVAGO.pk product pages.
 *
 * Discovery: https://www.dvago.pk/sitemap.xml is an index; its product-sitemap
 * files list every /p/<slug> page. About 4 in 10 of those URLs are dead: the
 * site answers 200 with its home page. A page is a product only if its
 * embedded data has a product row with the page's own slug.
 *
 * Parse: DVAGO's JSON-LD has only name, image and brand, so fields come from
 * the Next.js flight payload (self.__next_f) instead: the product row
 * (Title, Brand = the manufacturer, Generics, Category, Price, ProductImage,
 * ProductID) and productDescriptionJson ("USAGE AND SAFETY": Indication, Side
 * Effects). DVAGO does not publish the DRAP registration number. The brand,
 * strength and form are read from the title.
 */

export const DVAGO_SOURCE = 'dvago';
export const DVAGO_SITEMAP_INDEX = 'https://www.dvago.pk/sitemap.xml';

/** The /p/<slug> of a product URL, or null. */
export function dvagoSlug(url: string): string | null {
  const m = url.match(/^https:\/\/www\.dvago\.pk\/p\/([^/?#]+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

/** The flight payload strings pushed by the page, joined. */
export function flightPayload(html: string): string {
  let out = '';
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) {
    try {
      out += JSON.parse(`"${m[1]}"`);
    } catch {
      // a chunk that isn't a plain JSON string: not product data
    }
  }
  return out;
}

/** The JSON object that encloses position `at` (or starts at `start`). */
function objectFrom(s: string, start: number): any | null {
  if (start < 0 || s[start] !== '{') return null;
  let depth = 0;
  let inString = false;
  for (let j = start; j < s.length; j++) {
    const ch = s[j];
    if (inString) {
      if (ch === '\\') j++;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) {
      try {
        return JSON.parse(s.slice(start, j + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

/** The product row whose Slug is this page's slug. */
function productRow(payload: string, slug: string): any | null {
  const needle = `"Slug":${JSON.stringify(slug)}`;
  let i = payload.indexOf(needle);
  while (i >= 0) {
    // the row starts at the nearest "{" before the key that parses and has this Slug
    for (let start = payload.lastIndexOf('{', i); start >= 0 && i - start < 4000; start = payload.lastIndexOf('{', start - 1)) {
      const row = objectFrom(payload, start);
      if (row && row.Slug === slug && 'Title' in row) return row;
    }
    i = payload.indexOf(needle, i + needle.length);
  }
  return null;
}

function descriptionData(payload: string): any | null {
  const key = '"productDescriptionJson":';
  const i = payload.indexOf(key);
  if (i < 0) return null;
  return objectFrom(payload, i + key.length)?.Data?.[0] ?? null;
}

const clean = (s: unknown): string | null => {
  if (s === null || s === undefined) return null;
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t || null;
};

/**
 * DVAGO's text keeps the source's layout as runs of spaces and "•" bullets.
 * Those become line breaks; the words are kept as written.
 */
export function dvagoText(s: unknown): string | null {
  if (s === null || s === undefined) return null;
  const text = String(s)
    .replace(/\r\n?/g, '\n')
    .replace(/ {3,}|\t+/g, '\n')
    .replace(/\s*•\s*/g, '\n• ')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l && l !== '•')
    .join('\n');
  return text || null;
}

/** "Fortazim Im/Iv Injection 0.5g (1 Box = 1 Injection)" → brand "Fortazim", strength "0.5 g", form INJECTION. */
export function parseDvagoTitle(title: string): { brand: string | null; strength: string | null; form: string | null } {
  const t = unglue(title.replace(/\(.*$/, '').trim());
  const form = findForm(t);
  const strength = findDoseStrengths(t)[0] ?? null;
  const cuts = [form?.index, strength?.index].filter((x): x is number => x !== undefined && x > 0);
  const brand = clean(
    t
      .slice(0, Math.min(...cuts, t.length))
      .replace(/\b(?:im\/iv|iv\/im|im|iv)\b/gi, ' ')
      .replace(/[\s\-,]+$/, ''),
  );
  return { brand, strength: strength?.text ?? null, form: form?.form ?? null };
}

export function parseDvagoPage(url: string, html: string): ParseResult {
  const slug = dvagoSlug(url);
  if (!slug) return { kind: 'dead', reason: 'not a /p/ URL' };
  const payload = flightPayload(html);
  const row = productRow(payload, slug);
  if (!row) return { kind: 'dead', reason: 'no product row for this slug' };
  const desc = descriptionData(payload) ?? {};
  const usage = desc['USAGE AND SAFETY'] ?? {};
  const spec = desc.SPECIFICATION ?? {};
  const title = clean(row.Title);
  const parts = title ? parseDvagoTitle(title) : { brand: null, strength: null, form: null };
  const price = clean(row.Price);
  return {
    kind: 'product',
    record: {
      sourceRecordId: clean(row.ProductID),
      rawJson: { row, description: desc },
      productType: clean(row.Category),
      name: parts.brand,
      title,
      generic: clean(row.Generics) ?? clean(spec.Generics),
      manufacturer: clean(row.Brand),
      strength: parts.strength,
      dosageForm: parts.form,
      // "0.00" is an out-of-stock product with no price shown
      price: price && Number(price) > 0 ? price : null,
      indications: dvagoText(usage.Indication),
      sideEffects: dvagoText(usage['Side Effects']),
      imageUrl: clean(row.ProductImage),
    },
  };
}

export const dvago: PharmacySource = {
  code: DVAGO_SOURCE,
  async discover(fetcher: PoliteFetcher): Promise<string[]> {
    const index = await fetcher.get(DVAGO_SITEMAP_INDEX);
    if (index.status !== 200) throw new Error(`sitemap index answered ${index.status}`);
    const productMaps = sitemapLocs(index.body).filter((u) => /product-sitemap[^/]*\.xml$/.test(u));
    console.log(`  ${DVAGO_SITEMAP_INDEX}: ${productMaps.join(', ')}`);
    const seen = new Set<string>();
    for (const sm of productMaps) {
      const r = await fetcher.get(sm);
      if (r.status !== 200) throw new Error(`sitemap ${sm} answered ${r.status}`);
      const locs = sitemapLocs(r.body).filter((u) => dvagoSlug(u));
      console.log(`  ${sm}: ${locs.length} /p/ URLs`);
      for (const u of locs) seen.add(u);
    }
    const urls = [...seen];
    console.log(`  ${urls.length} unique product URLs; first 5:`);
    urls.slice(0, 5).forEach((u) => console.log(`    ${u}`));
    return urls;
  },
  parse: parseDvagoPage,
  isMedicine: (r) => r.productType === 'Medicine',
};

if (require.main === module) void runCli(dvago);
