// Adapter for Getz Pharma's product catalogue.
// Source: https://getzpharma.com/products/?country=pakistan (product list,
// one page) and one page per product, e.g. https://getzpharma.com/product/risek/.
// robots.txt asks for Crawl-delay: 10. Last verified: 2026-12-23.
// Curation notes: docs/curation/sources/manufacturer-getz.md
import { load } from 'cheerio';
import { BaseHttpAdapter } from './base-http-adapter';
import { cleanBrand, collapse, formatStrength, isCombination, mapDosageForm, STRENGTH_PATTERN } from './normalize';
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

export const GETZ_LIST_URL = 'https://getzpharma.com/products/?country=pakistan';
const MANUFACTURER = 'Getz Pharma';
const MIN_PRODUCTS = 10;

export class ManufacturerGetzAdapter extends BaseHttpAdapter implements SourceAdapter {
  readonly sourceCode = 'manufacturer-getz';
  readonly label = 'Getz Pharma';
  readonly indexUrls = [GETZ_LIST_URL];
  readonly crawlDelayMs = 10_000;
  readonly sourcedFields: readonly SourcedField[] = ['generic', 'sourceUrl'];

  fetchIndex(): Promise<FetchedPage[]> {
    return this.getAll(this.indexUrls);
  }

  fetchDetails(refs: ProductRef[]): Promise<FetchedPage[]> {
    return this.getAll(refs.map((r) => r.url));
  }

  healthCheck(index: FetchedPage[]): HealthResult {
    const page = index[0];
    if (!page || !/Getz Pharma/i.test(page.body)) {
      return { ok: false, message: 'the product list no longer mentions Getz Pharma', productCount: 0 };
    }
    const count = this.listProducts(index).length;
    return count >= MIN_PRODUCTS
      ? { ok: true, message: `${count} products listed`, productCount: count }
      : { ok: false, message: `expected ${MIN_PRODUCTS}+ products, found ${count}`, productCount: count };
  }

  listProducts(index: FetchedPage[]): ProductRef[] {
    const $ = load(index[0]?.body ?? '');
    const refs: ProductRef[] = [];
    $('li.custom-product-box a.font-of-product-box').each((_, a) => {
      const link = $(a);
      const url = link.attr('href');
      const generic = collapse(link.find('span').text()).replace(/^\(|\)$/g, '');
      const name = cleanBrand(link.clone().children('span').remove().end().text());
      if (url && name) refs.push({ name, generic: generic || undefined, url });
    });
    return refs;
  }

  parse(index: FetchedPage[], details: FetchedPage[]): ParseResult {
    const byUrl = new Map(this.listProducts(index).map((r) => [r.url, r]));
    const records: MedicineRecord[] = [];
    const skipped: SkippedEntry[] = [];

    for (const page of details) {
      const ref = byUrl.get(page.url);
      if (!ref) throw new SourceStructureError(`${page.url} is not in the product list`);
      const $ = load(page.body);

      const generic = collapse($('.sp_generic .attribute_info').first().text());
      const form = $('.prod_form').first();
      if (!generic || form.length === 0) {
        throw new SourceStructureError(`${page.url} has no Generic Name or "Available as" block`);
      }
      if (isCombination(generic)) {
        skipped.push({ name: ref.name, reason: `combination product (${generic})`, url: page.url });
        continue;
      }

      // "Available as": a heading per form, followed by a list of strengths.
      let current: string | undefined;
      let headings = 0;
      form.find('.prod-type-heading, .prod-type-strength').each((_, el) => {
        const block = $(el);
        if (block.hasClass('prod-type-heading')) {
          current = collapse(block.text());
          headings++;
          return;
        }
        block.find('li').each((__, li) => {
          const text = collapse($(li).text());
          const dosageForm = current ? mapDosageForm(current) : undefined;
          if (!dosageForm) {
            skipped.push({ name: ref.name, reason: `form not in the schema (${current ?? 'none'} ${text})`, url: page.url });
          } else if (isCombination(text) || !STRENGTH_PATTERN.test(text)) {
            skipped.push({ name: ref.name, reason: `strength not a single value (${text})`, url: page.url });
          } else {
            records.push({
              name: ref.name,
              generic,
              manufacturer: MANUFACTURER,
              dosageForm,
              strength: formatStrength(text.match(STRENGTH_PATTERN)![0]),
              sourceUrl: page.url,
            });
          }
        });
      });
      if (headings === 0) throw new SourceStructureError(`${page.url} lists no dosage forms`);
    }

    return { records, skipped };
  }
}
