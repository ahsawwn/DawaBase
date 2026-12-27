import * as cheerio from 'cheerio';
import type { PoliteFetcher } from '../raw';
import { blockText, runCli, sitemapLocs, type ParseResult, type PharmacySource } from './pharmacy';

/**
 * Dawaai.pk medicine pages.
 *
 * Discovery: the product sitemaps robots.txt lists. They overlap and some
 * entries are malformed ("…-25593.htmlmixel-3-25593.html", "?source=…"), so
 * each URL is cut back to /medicine/<slug>-<id>.html and the first URL seen
 * for each numeric product id is kept. /otc/ (non-medicine) pages are not
 * crawled.
 *
 * Parse: the Drug JSON-LD block (generic, strength, form, manufacturer,
 * image) and the Product block (productID, price), plus the page's
 * "Indications" and "Side Effects" sections. Dawaai does not publish the DRAP
 * registration number.
 */

export const DAWAAI_SOURCE = 'dawaai';
export const DAWAAI_SITEMAPS = [
  'https://dawaai.pk/sitemap.xml',
  'https://dawaai.pk/sitemap_second.xml',
  'https://dawaai.pk/sitemap_new.xml',
  'https://dawaai.pk/images_sitemap.xml',
];

const PRODUCT_URL = /^(https:\/\/dawaai\.pk\/medicine\/[^/?#]*?-(\d+)\.html)/;

/** The clean product URL and its numeric id, or null for anything else. */
export function dawaaiProductUrl(loc: string): { url: string; id: string } | null {
  const m = loc.trim().match(PRODUCT_URL);
  return m ? { url: m[1], id: m[2] } : null;
}

/** Product URLs from the sitemaps' <loc> lists, one per product id, in first-seen order. */
export function dawaaiProductUrls(sitemaps: string[][]): string[] {
  const byId = new Map<string, string>();
  for (const locs of sitemaps) {
    for (const loc of locs) {
      const p = dawaaiProductUrl(loc);
      if (p && !byId.has(p.id)) byId.set(p.id, p.url);
    }
  }
  return [...byId.values()];
}

/** JSON-LD blocks; Dawaai's contain raw line breaks inside strings, which JSON forbids. */
function jsonLd($: cheerio.CheerioAPI): any[] {
  return $('script[type="application/ld+json"]')
    .toArray()
    .map((e) => {
      try {
        return JSON.parse($(e).text().replace(/[\u0000-\u001f]+/g, ' '));
      } catch {
        return null;
      }
    })
    .filter((j) => j && typeof j === 'object');
}

const clean = (s: unknown): string | null => {
  if (s === null || s === undefined) return null;
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t || null;
};

/** A page section by its <h2> heading ("Indications", "Side Effects"), heading removed. */
function section($: cheerio.CheerioAPI, heading: string): string | null {
  const h = $('h2')
    .filter((_, e) => $(e).text().trim().toLowerCase() === heading.toLowerCase())
    .first();
  if (!h.length) return null;
  const box = h.parent().clone();
  box.find('h2').first().remove();
  return blockText($, box);
}

export function parseDawaaiPage(url: string, html: string): ParseResult {
  const $ = cheerio.load(html);
  const blocks = jsonLd($);
  const drug = blocks.find((j) => j['@type'] === 'Drug');
  const product = blocks.find((j) => j['@type'] === 'Product');
  if (!drug && !product) return { kind: 'dead', reason: 'no Drug or Product data' };

  // A combination lists one DrugStrength per ingredient: keep all of them, so
  // the matcher sees a combination and never links it to a single generic.
  const strengths: Array<{ activeIngredient?: string }> = Array.isArray(drug?.availableStrength) ? drug.availableStrength : [];
  const ingredients = strengths.map((s) => clean(s.activeIngredient)).filter((s): s is string => !!s);
  const generic = ingredients.length > 1 ? ingredients.join(' + ') : clean(drug?.nonProprietaryName) ?? ingredients[0] ?? null;

  const idFromUrl = dawaaiProductUrl(url)?.id ?? null;
  const title = clean($('h1').first().text());
  return {
    kind: 'product',
    record: {
      sourceRecordId: clean(product?.productID) ?? idFromUrl,
      rawJson: { drug: drug ?? null, product: product ?? null, h1: title },
      productType: drug ? 'Drug' : 'Product',
      name: clean(drug?.name ?? product?.name),
      title,
      generic,
      manufacturer: clean(drug?.manufacturer ?? product?.brand?.name),
      strength: clean(drug?.drugUnit),
      dosageForm: clean(drug?.dosageForm),
      price: clean(product?.offers?.price ?? drug?.offers?.price),
      indications: section($, 'Indications'),
      sideEffects: section($, 'Side Effects'),
      imageUrl: clean(drug?.image ?? product?.image),
    },
  };
}

export const dawaai: PharmacySource = {
  code: DAWAAI_SOURCE,
  async discover(fetcher: PoliteFetcher): Promise<string[]> {
    const lists: string[][] = [];
    for (const sm of DAWAAI_SITEMAPS) {
      const r = await fetcher.get(sm);
      if (r.status !== 200) throw new Error(`sitemap ${sm} answered ${r.status}`);
      const locs = sitemapLocs(r.body);
      console.log(`  ${sm}: ${locs.length} <loc>`);
      lists.push(locs);
    }
    const urls = dawaaiProductUrls(lists);
    console.log(`  ${urls.length} unique /medicine/ products; first 5:`);
    urls.slice(0, 5).forEach((u) => console.log(`    ${u}`));
    return urls;
  },
  parse: parseDawaaiPage,
  // only /medicine/ pages are crawled; a page without the Drug block is still listed as a medicine
  isMedicine: () => true,
};

if (require.main === module) void runCli(dawaai);
