# manufacturer-highnoon: Highnoon Laboratories

## Basis for reuse

**Waiting for written permission. Don't import from this source yet.**

- We asked Highnoon for permission by email, and told them we won't import
  their data without it. That promise applies even though
  [ADR-0006](../../decisions/0006-data-sourcing-policy.md) would otherwise
  allow basic facts. No reply isn't permission.
- Terms: none restricting reuse were found on the site, only a general "All
  Rights Reserved" line.
- Consent: requested, no reply yet
- Checked: 2026-12-22

If Highnoon agrees, record the details and any conditions here. Even then,
don't copy descriptions, images or leaflets unless they allow it.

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
