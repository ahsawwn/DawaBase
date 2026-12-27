# catalog: the bulk catalog toolchain

Tools that turn large public medicine lists into CSV files for the existing
importer (`pnpm --filter api run data:import`). The DRAP Pharmaceutical
Product Price Index is the first source (Phase 14). Two online pharmacies,
Dawaai and DVAGO, add clinical text and images (Phase 15, local only).

This package is separate from the API. It never writes to Postgres itself:
every medicine reaches DawaBase through a CSV part and `data:import`, so the
importer's rules (validation, verified rows, batches) still apply. The manual
CSV path and the Phase 13 refresh adapters are unchanged.

## Pipeline

```
crawl  →  raw pages (gzipped HTML) + raw_products   (staging.db)
normalize  →  normalized_products, conflicts, match_log
export  →  CSV parts of 500 rows  →  data:import, one batch per part

pharmacy crawl  →  raw pages + enrichment_records + images   (staging.db, images/)
match  →  DRAP registration and DawaBase generic per record, generic_texts
```

## Where the data goes

Everything is written under `data/catalog/` at the repository root. The whole
`data/` folder is in `.gitignore`: raw pages, the staging database and the
exports are never committed. Set `CATALOG_DIR` to use another folder.

```
data/catalog/
  raw/<source>/<yyyy-mm-dd>/page-NNNN.html.gz   raw snapshots, gzipped
  raw/<source>/<yyyy-mm-dd>/meta.json           url, status, bytes, sha256 per page
  normalized/<source>-<yyyy-mm-dd>.jsonl        normalized rows, one per line
  images/<source>/<brand-slug>/<sha1>.jpg       product images, at most 800 px, JPEG q80
  staging.db                                    SQLite staging database
  exports/<run>/dawabase-<source>-<date>-part-NNN.csv
```

The `sha256` in `meta.json` and `raw_pages` is of the uncompressed HTML.

## Staging database

`staging.db` uses Node's built-in `node:sqlite` (Node 22.13 or later), so
there's no native module to build. Tables:

| Table | One row per |
|-------|-------------|
| `runs` | source and date. Starting again on the same date resumes that run |
| `raw_pages` | page fetched: URL, status, bytes, sha256, file, rows parsed, error |
| `raw_products` | row read from a page, exactly as shown, plus the row as JSON |
| `normalized_products` | raw row after normalization, with confidence and why it was or wasn't exported |
| `conflicts` | thing a curator may want to review: packs not chosen, manufacturer merges, duplicates, rows that match an existing medicine, generic spelling matches |
| `match_log` | normalized row compared with the DawaBase database |
| `enrichment_urls` | product URL a pharmacy run discovered, in order; its `seq` is the page's `page_no` |
| `enrichment_records` | pharmacy product page as parsed, plus its DRAP and generic matches |
| `enrichment_conflicts` | ambiguous match, or two texts for one generic (within a source or between sources) |
| `image_downloads` | image URL: file, sha1, sizes, or the error |
| `generic_texts` | indications or side effects chosen for a DawaBase generic, with its source page |

Open it with any SQLite client, e.g. `sqlite3 data/catalog/staging.db`.

## Crawling rules

- User-Agent `DawaBase/0.1 (+https://github.com/ahsawwn/DawaBase)`.
- At most one request per second per host, and a 10 s timeout (30 s for the
  pharmacy crawls, whose sitemaps are large).
- On a 5xx error or a timeout, up to 3 retries, waiting 2 s, 4 s and 8 s.
- A 404 is logged and skipped.
- A 403 stops the whole run: the site is refusing us, and we don't push past it.
- `robots.txt` is checked before a new source is added. No login walls, no
  Cloudflare bypass, no browser automation.

## Normalization

The rules are in [`src/normalize.ts`](src/normalize.ts); each is tested in
[`test/normalize.test.ts`](test/normalize.test.ts) on real DRAP rows.

- **Confidence:**
  - HIGH: brand, strength, a known dosage form and one generic all come from
    the product name and composition.
  - MEDIUM: one fallback was used, e.g. the strength appears only in the
    composition, or the generic matched an existing name by spelling.
  - LOW: something required is missing. LOW rows stay in staging and are
    never exported.
- Nothing is invented. A field the source doesn't show stays empty.
- A bare volume such as `0.5 ml` is a dose volume, not a strength.
- Generic names reuse an existing DawaBase generic when they are the same
  ingredient, e.g. `Amoxycillin` becomes `Amoxicillin`.
- Combinations are kept in staging but not exported yet.

## Commands

Run from the repository root:

```sh
pnpm --filter catalog test        # unit tests
pnpm --filter catalog typecheck
```

### DRAP price index

```sh
pnpm --filter catalog run crawl:drap-price -- --pages 1-5   # probe a few pages
pnpm --filter catalog run crawl:drap-price                  # whole index
pnpm --filter catalog run crawl:drap-price -- --reparse     # re-read saved pages, fetch nothing
```

The full crawl reads the last page number from page 1's pager. If the pager is
missing, it keeps going until a page comes back empty. On 2026-12-24 the index had
1,114 pages (22,269 rows), and the crawl took 19 minutes.

**Resuming:** a run is keyed by source and date. Running the command again
on the same date skips pages already saved; `--date YYYY-MM-DD` resumes an
earlier day's run.

**Failures:**
- A 403 stops the crawl at once.
- A page that still fails after its retries is recorded as failed. The
  crawl moves on, and the next run on that date fetches it again. Five
  failures in a row stop the crawl.
- If the table's columns change, the crawl stops with a `StructureError`
  rather than guessing.

### Normalize and dedupe

```sh
pnpm --filter catalog run normalize:drap                    # latest run
pnpm --filter catalog run normalize:drap -- --date 2026-12-24
```

This reads the run's raw rows and DawaBase, then rewrites `normalized_products`,
`conflicts` and `match_log` for that run. It also writes
`normalized/<source>-<date>.jsonl`. Running it again replaces that run's
normalized data, so the result doesn't depend on earlier runs.

It reads three things from DawaBase: generics, manufacturers and medicines. The
connection is read-only, from `DATABASE_URL` or else `apps/api/.env`, and the URL
is never printed.

1. **Each row:** normalized with the rules above.
2. **Manufacturers:** names the same up to legal suffixes ("(Pvt.) Ltd." vs
   "Pvt Ltd") become one. An existing DawaBase name wins; otherwise the most
   common spelling.
3. **Generics:** spellings that differ only in case become one. A rare
   misspelling joins a much more common name (`Linzolid` into `Linezolid`)
   when they're within two edits and only one such name exists:
   - a spelling seen up to 5 times needs a name at least 5 times as common;
   - a spelling seen up to 10 times needs one at least 20 times as common.

   Two common names are never merged (Prednisolone and Prednisone stay
   apart), and nor is a name that only adds a word ("Vitamin" vs
   "Vitamin D").
4. **Not exported:** a row is kept in staging, but not exported, when it is:
   - `low-confidence`;
   - a `combination`;
   - from a `dsl-company` (see the DRAP source guide), or one with no licence
     line (`no-licence`).
5. **One row per medicine** (brand, strength, form, manufacturer). The kept
   row has the newest Effective From date, then the smallest pack. The others
   are skipped:
   - `other-pack`: same registration number;
   - `duplicate`: a different registration number.
6. **Create-only:** a medicine already in DawaBase is skipped as
   `existing-medicine`, so curated rows are never overwritten.

Every merge, pack choice, duplicate and existing match is logged in `conflicts`.

### Export and import

```sh
pnpm --filter catalog run export:drap                 # CSV parts of 500 rows
pnpm --filter catalog run import:drap -- --parts 1    # one part, to check it
pnpm --filter catalog run import:drap                 # every part not yet imported
```

**Export:** writes the run's export candidates to
`exports/drap-<date>/dawabase-drap-<date>-part-NNN.csv`:
- The columns are the importer's (see [docs/importing.md](../../docs/importing.md)).
- `category` and `description` are blank.
- The rows are in page order, so exporting the same run again gives the same
  parts.

**Import:** runs, for each part:

```sh
pnpm --filter api run data:import <part> --batch-name bulk-drap-<date>-part-NNN
```

It never writes to the database itself; `data:import` does, with all its
usual checks.

**Resuming:** a part whose batch label already has a SUCCEEDED `ImportBatch`
is skipped, so running the command again continues where it stopped. The run
stops at the first part that ends PARTIAL or FAILED, so that its row errors
can be looked at.

**Checking a part:** to dry-run a part first, call the importer yourself with
`--dry-run`.

The import uses `DATABASE_URL`, else `apps/api/.env`, the same as the API.

### Pharmacy enrichment (Dawaai, DVAGO)

```sh
pnpm --filter catalog run crawl:dawaai -- --limit 100 --date 2026-12-24   # probe
pnpm --filter catalog run crawl:dawaai -- --full --date 2026-12-24        # whole catalog
pnpm --filter catalog run crawl:dvago  -- --full --date 2026-12-24
pnpm --filter catalog run match                                            # both sources
pnpm --filter catalog run match -- --source dawaai
pnpm --filter catalog run apply:generic-texts -- --dry-run                 # what would change
pnpm --filter catalog run apply:generic-texts                              # write it
```

**Crawl** (one of `--limit N` or `--full` is required):
- **Finding pages:** the product URLs come from the sitemaps that
  `robots.txt` lists. Dawaai's are cleaned to one URL per product id
  (17,488 on 2026-12-24); DVAGO's list 24,011 `/p/` pages, about 4 in 10 of
  them dead.
- **Each page:** saved gzipped under `raw/<source>/<date>/`, then parsed
  into `enrichment_records`. Dawaai is read from its `Drug` and `Product`
  JSON-LD and its "Indications" and "Side Effects" sections; DVAGO from the
  Next.js payload embedded in the page. A page without the product's data is
  recorded as a dead page.
- **Images:** a medicine page's image is downloaded during the crawl, resized
  and stored once per sha1. Placeholders (Dawaai's empty `…/800/.webp`) are
  skipped, and so is a URL already downloaded. `--no-images` skips images.
- **Never stored:** pharmacy prices are read into staging but never exported.
  Neither site shows the DRAP registration number.

**Resuming:** the run's URL list is frozen in `enrichment_urls` the first
time a run starts. Running the same command with the same `--date` skips
every page that already has an outcome (saved, 404 or dead), so a crawl
stopped at hour 4 continues from there. Always pass `--date`: without it the
date is today's, and a new day starts a new run. `--from-url <url>` skips
ahead to a URL of the frozen list. `--reparse` parses the saved pages again
after a parser fix, without fetching.

**Failures:**
- A 403 stops the crawl at once (exit code 2); the log names the URL.
- A page that still fails after its retries is recorded, and the next run
  fetches it again. Five failures in a row stop the crawl (exit code 1).
- The two crawls can run at the same time in two terminals: they use
  different hosts, and the staging database waits for the other writer.

**Match:** reads DawaBase (read-only) and the latest DRAP run in staging,
then for each record:
1. **Brand level:** brand + strength + form + manufacturer, then brand +
   strength + form, then brand + strength if only one DRAP registration has
   it. A tie goes to the closest manufacturer; otherwise the record is
   `ambiguous` and logged. The registration links to the Medicine whose
   `sourceRecordId` holds it.
2. **Generic level:** a single-ingredient generic linked to an existing
   DawaBase generic (salts and route words dropped, close spellings
   accepted). Combinations are not linked, and no generic is created.
3. **Text per generic:** for indications and side effects, the text most of
   a source's pages share; Dawaai first, DVAGO where Dawaai has none. Other
   texts are logged in `enrichment_conflicts`; texts are never merged.
   Placeholder text, such as Dawaai's stock "This medicine has no known side
   effects", counts as no text.

**Apply:** `apply:generic-texts` writes the texts `match` chose to the
`Generic` columns `indications` and `sideEffects`, each with its own source
and page (`indicationsSource`, `indicationsSourceUrl`, `sideEffectsSource`,
`sideEffectsSourceUrl`), in one transaction:
- **Sync:** a generic that no longer has a text in staging is cleared, and a
  rerun with nothing new writes nothing. It prints the counts before and
  after; `--dry-run` only prints the plan.
- **Only those columns:** medicines, DRAP fields and the CSV import are not
  touched.
- **Local only:** it refuses any database host but localhost, until the
  Dawaai and DVAGO terms are settled. The API does not serve these columns
  yet.
- **Mismatches stop it:** if a staging generic id is missing from the
  database, or has another name there, it stops without writing. Run `match`
  again against that database first.
