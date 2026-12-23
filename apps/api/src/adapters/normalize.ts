// Value rules shared by the adapters. They copy what the curators did by
// hand (see the comment block of each curated CSV), so a refresh of an
// unchanged source produces no updates.

/** `25mg` -> `25 mg`, `250mg/5ml` -> `250 mg/5 ml`, `0.4 MG` -> `0.4 mg`, `1 %` -> `1%`. */
export function formatStrength(raw: string): string {
  return raw
    .trim()
    .split('/')
    .map((part) =>
      part.trim().replace(/^(\d+(?:\.\d+)?)\s*(mg|mcg|µg|g|ml|iu|%)$/i, (_m, n: string, u: string) =>
        u === '%' ? `${n}%` : `${n} ${u.toLowerCase() === 'iu' ? 'IU' : u.toLowerCase()}`,
      ),
    )
    .join('/');
}

/** One strength, optionally per volume: `250mg`, `2.5mg/5ml`, `0.4 mg`. */
export const STRENGTH_PATTERN = /\d+(?:\.\d+)?\s*(?:mg|mcg|µg|g|ml|iu|%)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:ml|g))?/i;

/** Source wording -> DosageForm. Anything else is skipped, never guessed. */
const FORMS: Array<[RegExp, string]> = [
  [/\b(?:film-coated |enteric-coated |chewable )?tablets?\b/i, 'TABLET'],
  [/\bcapsules?\b/i, 'CAPSULE'],
  [/\bsyrups?\b/i, 'SYRUP'],
  [/\bsuspensions?\b/i, 'SUSPENSION'],
];

export function mapDosageForm(text: string): string | undefined {
  return FORMS.find(([re]) => re.test(text))?.[1];
}

/** `Risek®` -> `Risek`, `Resmirom™` -> `Resmirom`. */
export function cleanBrand(raw: string): string {
  return raw.replace(/[®™©]/g, '').replace(/\s+/g, ' ').trim();
}

export function collapse(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** True when the text names more than one active ingredient. */
export function isCombination(text: string): boolean {
  return /\s\+\s|;/.test(text) || (text.match(new RegExp(STRENGTH_PATTERN.source, 'gi')) ?? []).length > 1;
}
