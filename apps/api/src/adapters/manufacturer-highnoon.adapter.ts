// Adapter for Highnoon Laboratories' brand pages.
// Source: https://highnoon-labs.com/hi_products-sitemap.xml (every brand page,
// one request) and one page per brand, e.g. https://highnoon-labs.com/hi_products/loprin/.
// robots.txt blocks only /wp-admin/ and sets no crawl delay; we wait 10 s anyway.
// Last verified: 2026-12-23. Curation notes: docs/curation/sources/manufacturer-highnoon.md
import { CheerioAPI, load } from 'cheerio';
import { BaseHttpAdapter } from './base-http-adapter';
import { collapse, formatStrength, isCombination, mapDosageForm, STRENGTH_PATTERN } from './normalize';
import {
  FetchedPage,
  HealthResult,
  MedicineRecord,
  ParseResult,
  ProductRef,
  SkippedEntry,
  SourceAdapter,
  SourcedField,
  SourceStructureError,
} from './types';

export const HIGHNOON_SITEMAP_URL = 'https://highnoon-labs.com/hi_products-sitemap.xml';
const PRODUCT_URL = /^https:\/\/highnoon-labs\.com\/hi_products\/[^/]+\/$/;
const MANUFACTURER = 'Highnoon Laboratories';
const MIN_PRODUCTS = 10;

/** Pack wording on the Presentation section: `2 x 7's`, `10's`, `pack of 30 tablets`, `bottle of 60mL`. */
const PACK = /(\d+)\s*[x×]\s*(\d+)\s*[’'‘`]?\s*s\b|(\d+)\s*[’'‘`]\s*s\b|pack of (\d+)\s*(?:tablets|capsules)|bottle of (\d+(?:\.\d+)?)\s*ml/gi;

interface Pack {
  at: number;
  count?: number;
  ml?: string;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class ManufacturerHighnoonAdapter extends BaseHttpAdapter implements SourceAdapter {
  readonly sourceCode = 'manufacturer-highnoon';
  readonly label = 'Highnoon Laboratories';
  readonly indexUrls = [HIGHNOON_SITEMAP_URL];
  readonly crawlDelayMs = 10_000;
  readonly sourcedFields: readonly SourcedField[] = ['generic', 'packSize', 'sourceUrl'];
  /** Rewrites made when batch 1 was curated (see the CSV's comment block). */
  readonly genericAliases = {
    'Enteric-coated Aspirin': 'Aspirin', // the coating is a form, not an ingredient
    'Tamsulosin HCI': 'Tamsulosin HCl', // HCI is a typo for HCl
  };

  fetchIndex(): Promise<FetchedPage[]> {
    return this.getAll(this.indexUrls);
  }

  fetchDetails(refs: ProductRef[]): Promise<FetchedPage[]> {
    return this.getAll(refs.map((r) => r.url));
  }

  healthCheck(index: FetchedPage[]): HealthResult {
    const count = this.listProducts(index).length;
    return count >= MIN_PRODUCTS
      ? { ok: true, message: `${count} brand pages in the sitemap`, productCount: count }
      : { ok: false, message: `expected ${MIN_PRODUCTS}+ brand pages in the sitemap, found ${count}`, productCount: count };
  }

  listProducts(index: FetchedPage[]): ProductRef[] {
    const $ = load(index[0]?.body ?? '', { xml: true });
    return $('url > loc')
      .map((_, loc) => collapse($(loc).text()))
      .get()
      .filter((url) => PRODUCT_URL.test(url))
      .map((url) => {
        const slug = url.split('/').filter(Boolean).pop()!.replace(/-\d+$/, '');
        return { name: slug.charAt(0).toUpperCase() + slug.slice(1), url };
      });
  }

  parse(_index: FetchedPage[], details: FetchedPage[]): ParseResult {
    const records: MedicineRecord[] = [];
    const skipped: SkippedEntry[] = [];

    for (const page of details) {
      const $ = load(page.body);
      const brand = this.section($, 'brand name');
      const generic = this.section($, 'generic name');
      const composition = this.section($, 'composition');
      const presentation = this.section($, 'presentation');
      if (!brand || !generic || !composition || !presentation) {
        throw new SourceStructureError(`${page.url} lacks Brand Name, Generic Name, Composition or Presentation`);
      }
      const skip = (reason: string) => skipped.push({ name: brand, reason, url: page.url });
      if (isCombination(generic)) {
        skip(`combination product (${generic})`);
        continue;
      }

      // Composition entries look like "Axesom 20mg Capsule:" or "Montit 5mg Chewable Tablet:".
      const entry = new RegExp(`${escape(brand)}\\s+(${STRENGTH_PATTERN.source})\\s+([A-Za-z -]+?)\\s*:`, 'gi');
      const packs = this.packs(presentation);
      let entries = 0;
      for (const m of composition.matchAll(entry)) {
        entries++;
        const [, rawStrength, formText] = m;
        const dosageForm = mapDosageForm(formText);
        if (!dosageForm || /chewable/i.test(formText)) {
          skip(`form not in the schema (${rawStrength} ${formText})`);
          continue;
        }
        const strength = formatStrength(rawStrength);
        const packSize = this.packFor(presentation, packs, rawStrength, dosageForm);
        if (!packSize) {
          skip(`no pack size in the presentation for ${strength} ${formText.toLowerCase()}`);
          continue;
        }
        records.push({ name: brand, generic, manufacturer: MANUFACTURER, dosageForm, strength, packSize, sourceUrl: page.url });
      }
      if (entries === 0) skip('no "<brand> <strength> <form>:" entries in the composition');
    }
    return { records, skipped };
  }

  /** The text under an h4 label, up to the next h4. */
  private section($: CheerioAPI, label: string): string {
    const heading = $('h4').filter((_, h) => collapse($(h).text()).replace(/:$/, '').toLowerCase() === label).first();
    if (heading.length === 0) return '';
    const parts: string[] = [];
    heading.nextUntil('h4').each((_, el) => {
      parts.push($(el).html()?.replace(/<br\s*\/?>/gi, '\n') ?? '');
    });
    return collapse(load(parts.join('\n')).text().replace(/\n/g, ' \n '));
  }

  private packs(presentation: string): Pack[] {
    return [...presentation.matchAll(PACK)].map((m) => {
      const [, a, b, single, packOf, ml] = m;
      if (ml) return { at: m.index!, ml: `${ml} ml` };
      const count = a ? Number(a) * Number(b) : Number(single ?? packOf);
      return { at: m.index!, count };
    });
  }

  /** The first pack after the strength is mentioned; if the strength isn't mentioned, the only pack. */
  private packFor(presentation: string, packs: Pack[], rawStrength: string, dosageForm: string): string | undefined {
    const liquid = dosageForm === 'SYRUP' || dosageForm === 'SUSPENSION';
    const usable = packs.filter((p) => (liquid ? p.ml : p.count));
    const [num, unit] = [rawStrength.match(/\d+(?:\.\d+)?/)![0], rawStrength.replace(/^[\d.\s]+/, '').split('/')[0]];
    const mention = new RegExp(`(?<![\\d.])${escape(num)}\\s*${escape(unit)}`, 'i').exec(presentation);
    const pack = mention ? usable.find((p) => p.at > mention.index) : usable.length === 1 ? usable[0] : undefined;
    if (!pack) return undefined;
    if (pack.ml) return pack.ml;
    return `${pack.count} ${dosageForm === 'CAPSULE' ? 'capsules' : 'tablets'}`;
  }
}
