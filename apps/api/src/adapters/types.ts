// Source adapters (ADR-0008) turn a source's public pages into the same CSV
// rows a curator would write by hand. The CSV still goes through
// ImportService, so every import rule (ADR-0006) still applies.

/** One medicine as an adapter read it. Values use the curated CSV conventions. */
export interface MedicineRecord {
  /** Brand only, without strength or form: `Getryl`, not `Getryl 1 mg`. */
  name: string;
  generic?: string;
  manufacturer: string;
  /** A DosageForm enum value, e.g. `TABLET`. */
  dosageForm: string;
  /** With a space before the unit: `1 mg`, `250 mg/5 ml`. */
  strength: string;
  packSize?: string;
  /** Decimal as a string, e.g. `1686.52`. */
  pricePkr?: string;
  category?: string;
  sourceRecordId?: string;
  sourceUrl?: string;
}

/** CSV columns an adapter can fill from its source. Any other column is copied from the stored record. */
export type SourcedField = 'generic' | 'packSize' | 'pricePkr' | 'sourceRecordId' | 'sourceUrl';

export interface FetchedPage {
  url: string;
  status: number;
  body: string;
}

/** A product the source lists, before its details are read. */
export interface ProductRef {
  name: string;
  generic?: string;
  url: string;
}

export interface HealthResult {
  ok: boolean;
  message: string;
  /** Products found on the index pages. */
  productCount: number;
}

/** Something the source lists that the adapter could not turn into a record. */
export interface SkippedEntry {
  name: string;
  reason: string;
  url?: string;
}

export interface ParseResult {
  records: MedicineRecord[];
  skipped: SkippedEntry[];
}

/** Thrown when a page no longer has the structure the adapter expects. */
export class SourceStructureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SourceStructureError';
  }
}

export interface SourceAdapter {
  /** DataSource.code this adapter serves, e.g. `manufacturer-getz`. */
  readonly sourceCode: string;
  /** Human label for logs, e.g. `Getz Pharma`. */
  readonly label: string;
  /** The pages fetched first: the product list or sitemap. */
  readonly indexUrls: string[];
  /** Minimum gap between two requests to this source. */
  readonly crawlDelayMs: number;
  /** CSV columns this source provides (besides name, manufacturer, dosageForm and strength). */
  readonly sourcedFields: readonly SourcedField[];
  /**
   * Generic names the curators rewrote on import, as source text -> stored name.
   * Used only when the stored record already has the rewritten name.
   */
  readonly genericAliases?: Readonly<Record<string, string>>;

  fetchIndex(): Promise<FetchedPage[]>;
  /** Checks the index pages still look as expected. Runs before anything is parsed. */
  healthCheck(index: FetchedPage[]): HealthResult;
  listProducts(index: FetchedPage[]): ProductRef[];
  /** For sources with one page per product. Fetches only the products given. */
  fetchDetails?(refs: ProductRef[]): Promise<FetchedPage[]>;
  /** Throws SourceStructureError when a page has changed shape. */
  parse(index: FetchedPage[], details: FetchedPage[]): ParseResult;
}
