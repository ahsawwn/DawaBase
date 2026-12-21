# manufacturer-highnoon: Highnoon Laboratories

## Basis for reuse

**Basic facts only, without prior consent.** No terms or notice restricting
reuse were found on the site, only a general "All Rights Reserved" line.

- Don't copy descriptions, images or leaflets.
- Tell Highnoon when importing, and remove entries if it asks.
- Consent: none yet
- Checked: 2026-12-22. Check again for terms of use before each import.

## Product pages

[Products](https://highnoon-labs.com/products/) are grouped by therapeutic
area, e.g. [Cardiology](https://highnoon-labs.com/productcat/cardiology/).
Each area lists brand and generic names, linking to a page per brand, e.g.
[Loprin](https://highnoon-labs.com/hi_products/loprin/).

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Brand name | `name` | |
| Generic name | `generic` | `Enteric-coated Aspirin` becomes `Aspirin` |
| Composition | `strength`, `dosageForm` | Lists each strength, e.g. `Loprin 75mg Tablet` |
| Presentation | `packSize` | e.g. `blister pack of 30 tablets` |
| Description | none | Don't copy it; it's the company's own text |

Prices aren't shown, so leave `pricePkr` blank. Use the brand's page as
`sourceUrl`.

### Gotchas

- One page can cover several strengths. Add one row for each.
- Highnoon's therapeutic areas don't match our categories. `Cardiology`,
  for example, covers more than `Antihypertensive`. Leave `category` blank
  unless the match is clear.

**TODO:** only the Loprin page has been checked. Confirm that other brand
pages use the same layout.
