// Adapter for GSK Pakistan's Products A-Z list.
// Source: https://pk.gsk.com/en-pk/products/products-a-z/ (one page; products
// have no pages of their own). robots.txt allows everything. Last verified: 2026-12-23.
// Curation notes: docs/curation/sources/manufacturer-gsk-pk.md
import { load } from 'cheerio';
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

export const GSK_LIST_URL = 'https://pk.gsk.com/en-pk/products/products-a-z/';
const MANUFACTURER = 'GSK Pakistan';
const MIN_PRODUCTS = 10;
const FORM_WORDS = /\b(?:film-coated|tablets?|capsules?|syrups?|suspensions?)\b/gi;

interface Row {
  trademark: string;
  generic: string;
  area: string;
}

export class ManufacturerGskPkAdapter extends BaseHttpAdapter implements SourceAdapter {
  readonly sourceCode = 'manufacturer-gsk-pk';
  readonly label = 'GSK Pakistan';
  readonly indexUrls = [GSK_LIST_URL];
  readonly crawlDelayMs = 2_000;
  readonly sourcedFields: readonly SourcedField[] = ['generic', 'sourceUrl'];

  fetchIndex(): Promise<FetchedPage[]> {
    return this.getAll(this.indexUrls);
  }

  healthCheck(index: FetchedPage[]): HealthResult {
    const body = index[0]?.body ?? '';
    if (!/GSK/.test(body)) {
      return { ok: false, message: 'the page no longer mentions GSK', productCount: 0 };
    }
    if (!/Trademark/i.test(body) || !/Generic/i.test(body)) {
      return { ok: false, message: 'the Trademark / Generic table is gone', productCount: 0 };
    }
    const count = this.rows(index).length;
    return count >= MIN_PRODUCTS
      ? { ok: true, message: `${count} products listed`, productCount: count }
      : { ok: false, message: `expected ${MIN_PRODUCTS}+ products, found ${count}`, productCount: count };
  }

  listProducts(index: FetchedPage[]): ProductRef[] {
    return this.rows(index).map((r) => ({ name: r.trademark, generic: r.generic, url: GSK_LIST_URL }));
  }

  parse(index: FetchedPage[]): ParseResult {
    const rows = this.rows(index);
    if (rows.length === 0) throw new SourceStructureError('no product rows in the Trademark / Generic table');

    const records: MedicineRecord[] = [];
    const skipped: SkippedEntry[] = [];
    for (const row of rows) {
      const skip = (reason: string) => skipped.push({ name: row.trademark, reason, url: GSK_LIST_URL });

      if (!/general medicines/i.test(row.area)) {
        skip(`product area ${row.area || 'missing'}`);
        continue;
      }
      if (isCombination(row.generic)) {
        skip(`combination product (${row.generic})`);
        continue;
      }
      const dosageForm = mapDosageForm(row.trademark);
      if (!dosageForm) {
        skip('no dosage form in the trademark');
        continue;
      }
      // Strength comes from the Generic column, as in the curated batch.
      const strength = row.generic.match(STRENGTH_PATTERN)?.[0];
      if (!strength) {
        skip('no strength in the generic');
        continue;
      }
      const generic = collapse(row.generic.replace(strength, '')).replace(/[\s.,;]+$/, '');
      const name = collapse(row.trademark.replace(new RegExp(STRENGTH_PATTERN.source, 'gi'), '').replace(FORM_WORDS, ''));
      if (!name || !generic) {
        skip('no brand or generic left after removing form and strength');
        continue;
      }

      records.push({
        name,
        generic,
        manufacturer: MANUFACTURER,
        dosageForm,
        strength: formatStrength(strength),
        sourceUrl: GSK_LIST_URL,
      });
    }
    return { records, skipped };
  }

  private rows(index: FetchedPage[]): Row[] {
    const $ = load(index[0]?.body ?? '');
    const rows: Row[] = [];
    $('table tr').each((_, tr) => {
      const cells = $(tr)
        .find('td')
        .map((__, td) => collapse($(td).text()))
        .get();
      if (cells.length >= 2 && cells[0]) {
        rows.push({ trademark: cells[0], generic: cells[1], area: cells[2] ?? '' });
      }
    });
    return rows;
  }
}
