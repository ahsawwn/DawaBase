# manufacturer-gsk-pk: GSK Pakistan

## Source check

**Approved under [ADR-0006](../../decisions/0006-data-sourcing-policy.md)**,
for facts only.

- Public page, no login. `robots.txt` allows everything.
- The [terms of use](https://pk.gsk.com/en-pk/terms-of-use/) allow copying
  only for "personal and non-commercial use". We rely on ADR-0006's view
  that product facts aren't covered; remove the data at once if GSK asks.
- Checked: 2026-12-22

## Products A-Z

<https://pk.gsk.com/en-pk/products/products-a-z/>: one list of all
products, with filters for product area and first letter.

| Shown on the page | CSV column | Notes |
|-------------------|------------|-------|
| Trademark | `name`, `dosageForm` | Combined, e.g. `Amoxil 500mg Capsules`; split it |
| Generic | `generic`, `strength` | Combined, e.g. `Amoxycillin 500mg; Clavulanic Acid 125mg` |
| Product area | none | `General medicines` or `Vaccines`; not a therapeutic category |

The list doesn't show pack size, price or product codes, so leave those
blank.

### Gotchas

- Ingredients are separated by either `;` or `,`.
- Some trademarks don't include a strength or form, so take the strength
  from the Generic column. If the form isn't shown, leave the product out.
- For combinations, the number in the trademark is the total:
  `Augmentin 625mg` is 500 mg + 125 mg. Use the number in the trademark, as
  the existing records do.

**TODO:** check whether products link to pages of their own. If they don't,
use the list's address as `sourceUrl`.
