/**
 * Normalization rules for bulk catalog rows (design: Phase 14, Step 0D).
 *
 * Every function here is pure. Nothing is invented: when a field can't be
 * read from the source text it comes back null, and the row's confidence
 * drops so it is kept in staging but not exported.
 */

export const DOSAGE_FORMS = [
  'TABLET',
  'CAPSULE',
  'SYRUP',
  'SUSPENSION',
  'INJECTION',
  'INFUSION',
  'DROPS',
  'CREAM',
  'OINTMENT',
  'GEL',
  'INHALER',
  'SACHET',
  'POWDER',
  'PATCH',
  'SUPPOSITORY',
  'OTHER',
] as const;
export type DosageFormEnum = (typeof DOSAGE_FORMS)[number];
export type Confidence = 'HIGH' | 'MEDIUM' | 'LOW';

export function collapse(s: string | null | undefined): string {
  return (s ?? '').replace(/[\u00a0\s]+/g, ' ').trim();
}

// ---------------------------------------------------------------- price, date

/** "Rs 1,354,005.54" → "1354005.54"; anything else → null. */
export function parsePrice(raw: string | null | undefined): string | null {
  const s = collapse(raw).replace(/^rs\.?\s*/i, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ''] = s.split('.');
  return `${whole}.${frac.padEnd(2, '0')}`;
}

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

/** "23 Jul, 2026" → "2026-07-23"; anything else → null. */
export function parseEffectiveDate(raw: string | null | undefined): string | null {
  const m = collapse(raw).match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*,?\s+(\d{4})$/);
  if (!m) return null;
  const month = MONTHS[m[2].toLowerCase()];
  return month ? `${m[3]}-${month}-${m[1].padStart(2, '0')}` : null;
}

// --------------------------------------------------------------- manufacturer

export interface ManufacturerParts {
  name: string;
  licenceType: 'DML' | 'DSL' | null;
  licenceNo: string | null;
}

/**
 * Splits the licence number ("DML: 000393", "DSL: 030") from the company
 * name. It may be on its own line or appended to the name.
 */
export function splitManufacturer(
  rawName: string | null | undefined,
  licenceLine?: string | null,
): ManufacturerParts {
  const LICENCE = /\b(DML|DSL)\s*[:#-]?\s*(\d+)\b/i;
  let name = collapse(rawName);
  let m = collapse(licenceLine).match(LICENCE);
  const inName = name.match(LICENCE);
  if (inName) {
    m = m ?? inName;
    name = collapse(name.slice(0, inName.index));
  }
  return {
    name,
    licenceType: m ? (m[1].toUpperCase() as 'DML' | 'DSL') : null,
    licenceNo: m ? m[2] : null,
  };
}

const LEGAL_WORDS = new Set([
  'pvt', 'private', 'ltd', 'limited', 'co', 'company', 'inc', 'incorporated',
  'corp', 'corporation', 'llc', 'plc', 'smc',
]);

/**
 * Comparison key for manufacturer names: case, punctuation and legal suffixes
 * ("(Pvt.) Ltd.", "Private Limited") don't count. "&" and "and" are the same.
 * Used only to find obvious duplicates; the display name is never the key.
 */
export function manufacturerKey(name: string): string {
  return collapse(name)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(' ')
    .filter((w) => w && !LEGAL_WORDS.has(w))
    .join(' ');
}

const KEEP_UPPER = /^(?:[A-Z]{1,3}|[A-Z]+\d+|\d+[A-Z]+)$/;
const TITLE_ALWAYS = new Set(['PVT', 'LTD', 'CO', 'INC', 'SMC', 'AND', 'OF', 'THE']);

/**
 * Title-cases a string only when it is written all in capitals
 * ("OLIVE LABORATORIES" → "Olive Laboratories"); mixed-case text is kept as
 * the source wrote it. Short all-caps tokens ("AGP", "B12") stay upper.
 */
export function displayCase(s: string): string {
  const text = collapse(s);
  if (!/[A-Z]/.test(text) || /[a-z]/.test(text)) return text;
  return text.replace(/[A-Z0-9][A-Z0-9'.-]*/g, (word) => {
    const bare = word.replace(/[^A-Z0-9]/g, '');
    if (KEEP_UPPER.test(bare) && !TITLE_ALWAYS.has(bare)) return word;
    return word.charAt(0) + word.slice(1).toLowerCase();
  });
}

// ------------------------------------------------------------------- strength

const NUM = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+`;
// Units are matched case-insensitively by hand so that the lookahead can be
// case-sensitive: "2mgMetformin" is 2 mg followed by the next ingredient.
const UNIT = String.raw`[mM][cC][gG]|[µμ][gG]|[uU][gG]|[mM][gG]|[gG][mM]|[gG]|[mM][iI][uU]|[iI]\.[uU]\.|[iI][uU]|[uU]nits?|[mM][mM][oO][lL]|[mM][eE][qQ]|[mM][lL]|%(?:\s*[wW]\s*/\s*[wWvV])?`;
const PER_UNIT = String.raw`[mM][lL]|[gG][mM]|[gG]|[dD][oO][sS][eE]`;
const STRENGTH_RE = new RegExp(
  String.raw`(?<![\d.,])(${NUM})\s*(${UNIT})(?![a-z])(?:\s*/\s*(${NUM})?\s*(${PER_UNIT})(?![a-z]))?`,
  'g',
);

/** Leaders ("……", "......") become spaces of the same length, so indexes stay valid. */
function blankLeaders(text: string): string {
  return text.replace(/[….]{2,}|…/g, (m) => ' '.repeat(m.length));
}

function unitOf(raw: string): string {
  const u = raw.toLowerCase().replace(/\s+/g, '');
  if (u.startsWith('%')) return '%';
  if (u === 'miu') return 'MIU';
  if (u === 'unit' || u === 'units') return 'units';
  if (u === 'mmol') return 'mmol';
  if (u === 'meq') return 'mEq';
  if (u === 'mcg' || u === 'µg' || u === 'μg' || u === 'ug') return 'mcg';
  if (u === 'gm' || u === 'g') return 'g';
  if (u === 'iu' || u === 'i.u.') return 'IU';
  return u;
}

function numberOf(raw: string): string {
  const n = raw.replace(/,/g, '');
  return n.startsWith('.') ? `0${n}` : n;
}

export interface StrengthMatch {
  text: string;
  index: number;
  end: number;
}

/** Every strength in the text, formatted like existing rows: "250 mg/5 ml", "1%". */
export function findStrengths(text: string): StrengthMatch[] {
  const out: StrengthMatch[] = [];
  for (const m of blankLeaders(text).matchAll(STRENGTH_RE)) {
    const unit = unitOf(m[2]);
    let s = unit === '%' ? `${numberOf(m[1])}%` : `${numberOf(m[1])} ${unit}`;
    if (m[4]) {
      const denUnit = unitOf(m[4]);
      s += m[3] ? `/${numberOf(m[3])} ${denUnit}` : `/${denUnit}`;
    }
    out.push({ text: s, index: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}

/**
 * Strengths that describe the active ingredient. A bare volume ("0.5 ml") is
 * the dose or fill volume of a vaccine or injection, not a strength.
 */
export function findDoseStrengths(text: string): StrengthMatch[] {
  return findStrengths(text).filter((s) => !/^[\d.]+ ml$/.test(s.text));
}

// ----------------------------------------------------------------- dosage form

interface FormRule {
  re: RegExp;
  form: DosageFormEnum;
}

/** Phrases that override single words ("Suspension for Injection" is an injection). */
const FORM_PHRASES: FormRule[] = [
  { re: /\b(?:suspension|solution|powder|emulsion)\s+for\s+infusion\b/i, form: 'INFUSION' },
  { re: /\b(?:suspension|solution|powder|emulsion)\s+for\s+injection\b/i, form: 'INJECTION' },
  { re: /\b(?:dry\s+|sterile\s+)?powder\s+(?:for\s+)?inj/i, form: 'INJECTION' },
  { re: /\b(?:powder|granules)\s+for\s+(?:oral\s+)?suspension\b/i, form: 'SUSPENSION' },
  { re: /\b(?:ophthalmic|eye|ear|otic)\s+(?:solution|drops?)\b/i, form: 'DROPS' },
];

const FORM_WORDS: FormRule[] = [
  { re: /\binfusions?\b/i, form: 'INFUSION' },
  { re: /\b(?:inj|injections?|injectable|vials?|amps?|ampoules?|pfs|pre-?filled|vaccines?|penfill?|cartridges?)\b/i, form: 'INJECTION' },
  { re: /\b(?:tabs?|tablets?|caplets?)\b/i, form: 'TABLET' },
  { re: /\b(?:caps?|capsules?)\b/i, form: 'CAPSULE' },
  { re: /\b(?:syrups?|syp)\b/i, form: 'SYRUP' },
  { re: /\b(?:susp|suspensions?|suspentions?)\b/i, form: 'SUSPENSION' },
  { re: /\bdrops?\b/i, form: 'DROPS' },
  { re: /\bcreams?\b/i, form: 'CREAM' },
  { re: /\b(?:ointments?|oint)\b/i, form: 'OINTMENT' },
  { re: /\bgels?\b/i, form: 'GEL' },
  { re: /\b(?:inhalers?|inh|hfa|evohaler|rotacaps?|accuhaler|diskus|turbuhaler)\b/i, form: 'INHALER' },
  { re: /\bsachets?\b/i, form: 'SACHET' },
  { re: /\bpowders?\b/i, form: 'POWDER' },
  { re: /\bpatch(?:es)?\b/i, form: 'PATCH' },
  { re: /\b(?:suppositor(?:y|ies)|supp)\b/i, form: 'SUPPOSITORY' },
];

/** "IM" / "IV" (written in capitals) name an injection route. */
const ROUTE = /\b(?:IM|IV|I\.M|I\.V)\b/;

export interface FormMatch {
  form: DosageFormEnum;
  word: string;
  index: number;
}

/** "HexaximSuspension" → "Hexaxim Suspension": the source sometimes glues words. */
export function unglue(text: string): string {
  return text.replace(
    /([a-z])(Suspension|Solution|Injection|Tablets?|Capsules?|Syrup|Infusion|Cream|Ointment|Gel|Drops|Inhaler|Sachet)\b/g,
    '$1 $2',
  );
}

/**
 * The dosage form named in the text: a phrase first, else the earliest form
 * word. A powder or an unnamed form with an IM/IV route is an injection.
 */
export function findForm(text: string): FormMatch | null {
  for (const rule of FORM_PHRASES) {
    const m = text.match(rule.re);
    if (m) return { form: rule.form, word: m[0], index: m.index ?? 0 };
  }
  let best: FormMatch | null = null;
  for (const rule of FORM_WORDS) {
    const m = text.match(rule.re);
    if (m && (best === null || (m.index ?? 0) < best.index)) {
      best = { form: rule.form, word: m[0], index: m.index ?? 0 };
    }
  }
  const route = text.match(ROUTE);
  if (route && (best === null || best.form === 'POWDER')) {
    return { form: 'INJECTION', word: best?.word ?? route[0], index: best?.index ?? route.index ?? 0 };
  }
  return best;
}

// ----------------------------------------------------------------------- brand

/** A form word written before the brand: "Cap Alfazole", "Inj. New-Zone", "Tablet Rezo-lid". */
const LEADING_FORM = /^(?:tab(?:let)?s?|cap(?:sule)?s?|inj(?:ection)?s?|syp|syrup|susp(?:ension)?)\.?\s+/i;

/** Brand = product name up to the first strength or form word, tidied. */
export function extractBrand(line1: string): string | null {
  const text = unglue(collapse(line1)).replace(LEADING_FORM, '');
  const cut = Math.min(
    findStrengths(text)[0]?.index ?? Infinity,
    findForm(text)?.index ?? Infinity,
    text.indexOf('(') >= 0 ? text.indexOf('(') : Infinity,
  );
  let brand = cut === Infinity ? text : text.slice(0, cut);
  brand = brand
    .replace(/[®™©]/g, '')
    .replace(/\b(?:IM|IV|SC)\b/g, '')
    .replace(/[\s\-–,./:+]+$/g, '')
    .trim();
  brand = collapse(brand);
  if (!/[A-Za-z]{2}/.test(brand) || brand.length > 60) return null;
  return displayCase(brand);
}

// --------------------------------------------------------------------- generic

const SALT_WORDS = new Set([
  'sodium', 'potassium', 'hydrochloride', 'hcl', 'hci', 'hydrobromide', 'sulphate',
  'sulfate', 'besylate', 'besilate', 'maleate', 'fumarate', 'citrate', 'mesylate',
  'mesilate', 'tartrate', 'succinate', 'acetate', 'phosphate', 'bromide', 'dihydrate',
  'trihydrate', 'monohydrate', 'anhydrous', 'hyclate', 'hemihydrate', 'heptahydrate',
  'hemifumarate', 'bisulfate', 'bisulphate', 'nitrate', 'lactate', 'calcium', 'magnesium',
  'dihydrochloride', 'hbr', 'methylsulfate', 'methylsulphate',
]);

/** Formulation words: "Omeprazole enteric coated pellets", "Clarithromycin taste masked granules". */
const FORMULATION_WORDS =
  /\b(?:enteric|coated|pellets?|granules?|taste|masked|sustained|extended|delayed|modified|release|ir|sr|er|xr|dr|cr)\b/gi;

/** Too general to be a generic on its own. */
const TOO_GENERAL = /^(?:vitamins?|minerals?|iron|multivitamins?|antigen|protein|serum)$/i;

/** Words that describe a grade or a specification, not the ingredient. */
const GRADE_WORDS =
  /\b(?:usp|bp|b\.p|ph\.?\s*eur|ip|specs?|specifications?|base|elemental|micronized|micronised|activity|approx(?:imately)?|\d+\s*hc[li])\b\.?/gi;
/** A form word at the end of a name: "Ondansetron HCl Dihydrate Tablet". */
const TRAILING_FORM = /\s+(?:tablets?|capsules?|injection|syrup|suspension|sachets?|vials?)\s*$/i;

const FILLER_END = /\b(?:each|contains?|of|with|and|equivalent|to|eq|per)$/i;
/** Descriptions, not ingredient names: "Purified HBs Antigen", "Inactivated …". */
const FILLER_START = /^(?:purified|inactivated|live|recombinant|each|one|single|attenuated)\b/i;
/** A form or packaging word means the text is a description, not a name. */
const NOT_A_NAME = /\b(?:tablets?|capsules?|injection|vials?|doses?|syrup|suspension|contains?|sachets?|powder)\b/i;

/** "Ciprofloxacin HCl eq to ciprofloxacin": the name after "eq. to" is the one the strength is for. */
// "eq to", "eq. to", "equivalent to", "eq toAmpicillin", "eq Chloroquine".
const EQUIVALENT = /^.*\b(?:eq(?:u(?:ivalent)?)?|e\.q)(?:\.\s*|\s+)(?:(?:to|of)\.?\s*)?/i;
/** A piece that only says "eq. to …": it restates the previous ingredient. */
const EQUIVALENT_PIECE = /^[\s,;]*(?:eq(?:u(?:ivalent)?)?|e\.q)\.?\s*(?:to|of)\b/i;

/** Cleans the text before a strength into an ingredient name, or null. */
export function ingredientName(segment: string): string | null {
  let name = segment
    .replace(/[…]+|\.{2,}|-{2,}|_{2,}/g, ' ')
    // "sterile powder of Cefotaxime", "lyophilized powder of …"
    .replace(/^.*\bpowder\s+of\s+/i, '');
  if (EQUIVALENT.test(name)) {
    const after = name.replace(EQUIVALENT, '');
    if (/[A-Za-z]{3}/.test(after)) name = after;
  }
  name = name
    .replace(/^\s*as\s+/i, '')
    .replace(/\s+as\s*(?:(?:tri|di|mono|hemi|sesqui)?hydrate)\b.*$/i, '')
    .replace(/\s+as\s+.*$/i, '')
    .replace(FORMULATION_WORDS, ' ')
    .replace(GRADE_WORDS, ' ')
    .replace(/[^A-Za-z0-9 '\-]/g, ' ');
  name = collapse(name).replace(/^[-'\s]+|[-'\s]+$/g, '').replace(TRAILING_FORM, '');
  let words = name.split(' ').filter(Boolean);
  while (words.length > 1 && SALT_WORDS.has(words[words.length - 1].toLowerCase())) {
    words = words.slice(0, -1);
  }
  name = words.join(' ');
  if (!/^[A-Za-z][A-Za-z0-9 '\-]{2,59}$/.test(name) || TOO_GENERAL.test(name)) return null;
  if (words.length > 5 || FILLER_END.test(name) || FILLER_START.test(name) || NOT_A_NAME.test(name)) {
    return null;
  }
  // A standalone number ("Poliovirus type 1", "Toxoid 20 Lf") means free text, not a name.
  if (words.some((w) => /^\d/.test(w))) return null;
  if (/^[a-z]/.test(name)) name = name.charAt(0).toUpperCase() + name.slice(1);
  return displayCase(name);
}

export interface Ingredient {
  name: string;
  strength: string | null;
}

export interface CompositionParse {
  ingredients: Ingredient[];
  combination: boolean;
  /** Strengths or names that couldn't be tied to an ingredient: the line wasn't fully read. */
  unread: number;
}

const NUM_UNIT = String.raw`\d[\d.,]*\s*(?:mcg|mg|gm|g|miu|iu)\b`;
const NAME_AFTER = String.raw`[A-Za-z][A-Za-z\-]+(?:\s+[A-Za-z][A-Za-z\-]+){0,2}`;

/**
 * Rewrites "strength then name" into "name then strength":
 * "eq. to 400mg moxifloxacin", "64.5mg of Chloroquine", and a line that
 * starts with a strength ("500 mg clotrimazole").
 */
function nameBeforeStrength(c: string): string {
  return c
    .replace(
      new RegExp(String.raw`\b((?:eq(?:u(?:ivalent)?)?|e\.q)\.?\s*to)\.?\s*(${NUM_UNIT})\s*(?:of\s+)?(${NAME_AFTER})`, 'gi'),
      '$1 $3 $2',
    )
    .replace(new RegExp(String.raw`(${NUM_UNIT})\s+of\s+(${NAME_AFTER})`, 'gi'), '$2 $1')
    .replace(new RegExp(String.raw`^\s*(${NUM_UNIT})\s+(${NAME_AFTER})`, 'i'), '$2 $1');
}

/** "Each tablet contains:", misspelled ("conatins") or glued to the name ("ContainsMetronidazole"). */
// A lowercase trailing "s" is always part of the word ("containsMetronidazole",
// "containssterile"); a capital "S" followed by lowercase starts the next word
// ("containSalbutamol" → "Salbutamol").
const ci = (word: string) => [...word].map((c) => `[${c}${c.toUpperCase()}]`).join('');
const CONTAINS = new RegExp(
  String.raw`^.{0,100}?(?:${['contain', 'conatin', 'coantain', 'contian'].map(ci).join('|')})(?:s|S(?![a-z]))?`,
);
/** "Each film coated tablet :" with no "contains". */
const EACH_COLON = /^\s*each\b[^:]{0,60}:/i;
const NAME_SEPARATORS = /\s*\+\s*|\s*\/\s*|\s*&\s*|\s+and\s+|\s*[;,]\s*/i;

/**
 * Reads the composition line strength by strength: the text before each
 * strength names the ingredient it belongs to. Text that is only leaders
 * ("……") between strengths moves the previous ingredient's strength ("as base").
 */
export function parseComposition(
  composition: string | null | undefined,
  productName = '',
): CompositionParse {
  let c = unglue(collapse(composition));
  if (!c) return { ingredients: [], combination: false, unread: 0 };
  const product = unglue(collapse(productName));
  if (product && c.length > product.length && c.toLowerCase().startsWith(product.toLowerCase())) {
    c = c.slice(product.length);
  }
  const stripped = c.replace(CONTAINS, '');
  c = stripped !== c ? stripped : c.replace(EACH_COLON, '');
  c = c.replace(/^[\s:;\-–.,]+/, '').replace(/[()[\]{}]/g, ' ');
  c = nameBeforeStrength(c);

  const strengths = findDoseStrengths(c);
  const pieces: Array<{ text: string; strength: string | null }> = [];
  let prev = 0;
  for (const st of strengths) {
    pieces.push({ text: c.slice(prev, st.index), strength: st.text });
    prev = st.end;
  }
  if (strengths.length === 0) pieces.push({ text: c, strength: null });

  // Text after the last strength: a different ingredient named there wasn't read.
  if (strengths.length) pieces.push({ text: c.slice(prev), strength: null });

  const ingredients: Ingredient[] = [];
  let unread = 0;
  const sameAs = (name: string) => ingredients.find((i) => i.name.toLowerCase() === name.toLowerCase());
  for (const piece of pieces) {
    if (ingredients.length && piece.strength && EQUIVALENT_PIECE.test(piece.text)) {
      const name = ingredientName(piece.text);
      const same = name ? sameAs(name) : undefined;
      if (same && piece.strength) same.strength = piece.strength;
      continue;
    }
    // "Lopinavir / Ritonavir 200/50mg": the bare "200/" belongs to the strength, not a name.
    const names = piece.text
      .replace(/[\d.\/\s]+$/, ' ')
      .split(NAME_SEPARATORS)
      .map(ingredientName)
      .filter((n): n is string => n !== null);
    if (names.length === 0) {
      if (!piece.strength) continue;
      if (ingredients.length && !/[A-Za-z]{3}/.test(piece.text)) {
        ingredients[ingredients.length - 1].strength = piece.strength;
      } else if (/[A-Za-z]{3}/.test(piece.text)) {
        unread++;
      }
      continue;
    }
    if (piece.strength === null && strengths.length) {
      // Trailing text: fine if it repeats an ingredient ("… Amoxicillin Base").
      if (names.some((n) => !sameAs(n))) unread++;
      continue;
    }
    for (const name of names) {
      const strength = names.length === 1 ? piece.strength : null;
      const same = ingredients.find((i) => i.name.toLowerCase() === name.toLowerCase());
      if (same) same.strength = strength ?? same.strength;
      else ingredients.push({ name, strength });
    }
  }
  return { ingredients, combination: ingredients.length > 1, unread };
}

export interface GenericParse {
  names: string[];
  combination: boolean;
}

/**
 * Generic name(s) from the composition line, e.g.
 * "Each tablet contains Azithromycin 250 mg" → ["Azithromycin"].
 * Several ingredients mark a combination.
 */
export function extractGenerics(
  composition: string | null | undefined,
  productName = '',
): GenericParse {
  const parsed = parseComposition(composition, productName);
  return { names: parsed.ingredients.map((i) => i.name), combination: parsed.combination };
}

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

export interface GenericMatch {
  name: string;
  /** 'exact' (case-insensitive), 'spelling' (close variant of an existing name) or 'new'. */
  method: 'exact' | 'spelling' | 'new';
}

/**
 * Reuses an existing generic name for the same ingredient. A spelling variant
 * ("Azythromycine" for "Azithromycin") counts only when it is close, long
 * enough, starts with the same two letters and has exactly one candidate.
 */
export function matchGeneric(name: string, existing: readonly string[]): GenericMatch {
  const lower = name.toLowerCase();
  const exact = existing.find((g) => g.toLowerCase() === lower);
  if (exact) return { name: exact, method: 'exact' };
  if (lower.length >= 6) {
    const close = existing.filter((g) => {
      const gl = g.toLowerCase();
      return gl.slice(0, 2) === lower.slice(0, 2) && levenshtein(gl, lower) <= 2;
    });
    if (close.length === 1) return { name: close[0], method: 'spelling' };
  }
  return { name, method: 'new' };
}

// ------------------------------------------------------------------- pack size

/** Units in the pack, for choosing between packs: "06's" → 6, "1x6" → 6, "0.5ml x10's" → 10. */
/** Curly and HTML-escaped apostrophes ("10’s", "2x7&rsquo;s") become plain ones. */
function plainApostrophes(s: string): string {
  return s.replace(/&rsquo;|&#39;|&#8217;|[’‘`]/g, "'");
}

export function packCount(raw: string | null | undefined): number | null {
  const s = plainApostrophes(collapse(raw));
  const counts = [...s.matchAll(/(\d+)\s*'\s*s\b/gi)];
  if (counts.length) return Number(counts[counts.length - 1][1]);
  const units = s.match(/(\d+)\s*(?:tablets?|capsules?|sachets?|vials?|amp(?:oule)?s?)\b/i);
  if (units) return Number(units[1]);
  const times = [...s.matchAll(/x\s*(\d+)/gi)];
  if (times.length) return Number(times[times.length - 1][1]);
  const bare = s.match(/^\(?\s*(\d+)\s*\)?$/);
  return bare ? Number(bare[1]) : null;
}

/** "20's" for a tablet becomes "20 tablets" (curation guide); anything else stays as shown. */
export function exportPackSize(raw: string | null | undefined, form: DosageFormEnum | null): string | null {
  const s = plainApostrophes(collapse(raw));
  if (!s) return null;
  const m = s.match(/^\(?0*(\d+)\s*'?\s*s\)?$/i);
  if (m && form === 'TABLET') return `${m[1]} tablet${m[1] === '1' ? '' : 's'}`;
  if (m && form === 'CAPSULE') return `${m[1]} capsule${m[1] === '1' ? '' : 's'}`;
  return s;
}

// ------------------------------------------------------------------- whole row

export interface DrapRawRow {
  rawName: string;
  rawComposition: string | null;
  rawManufacturer: string | null;
  licenceType: string | null;
  rawPack: string | null;
  rawPrice: string | null;
  regNo: string | null;
  effectiveFrom: string | null;
}

export interface NormalizedRow {
  brand: string | null;
  strength: string | null;
  dosageForm: string | null;
  dosageFormEnum: DosageFormEnum | null;
  genericNames: string[];
  genericRaw: string | null;
  genericMatch: GenericMatch['method'] | null;
  combination: boolean;
  manufacturer: string | null;
  licenceType: string | null;
  packSize: string | null;
  packCount: number | null;
  pricePkr: string | null;
  regNo: string | null;
  effectiveFrom: string | null;
  confidence: Confidence;
  notes: string[];
}

/**
 * One DRAP price-index row → a normalized row.
 *
 * HIGH: brand, strength, a known form and one generic all read from the name
 * and composition lines. MEDIUM: one fallback was used (strength or form only
 * in the composition, generic matched by spelling, no price). LOW: something
 * required is missing; the row is kept in staging but never exported.
 */
export function normalizeDrapRow(
  row: DrapRawRow,
  existingGenerics: readonly string[] = [],
): NormalizedRow {
  const notes: string[] = [];
  let medium = false;
  let low = false;
  const line1 = unglue(collapse(row.rawName));
  const line2 = unglue(collapse(row.rawComposition));

  const composition = parseComposition(line2 || null, line1);
  let strength = findDoseStrengths(line1)[0]?.text ?? null;
  if (!strength) {
    const only = composition.ingredients.length === 1 ? composition.ingredients[0].strength : null;
    const inComposition = [...new Set(findDoseStrengths(line2).map((s) => s.text))];
    const fallback = only ?? (inComposition.length === 1 ? inComposition[0] : null);
    if (fallback) {
      strength = fallback;
      medium = true;
      notes.push('strength from composition');
    } else {
      low = true;
      notes.push(inComposition.length ? 'several strengths, none in product name' : 'no strength');
    }
  }

  // "Budeform 100 HFA inhaler" + "Budesonide 100 mcg": the bare 100 is the strength.
  let brand = extractBrand(line1);
  const strengthNumber = strength?.match(/^[\d.]+/)?.[0];
  if (brand && strengthNumber && /[\s-]$/.test(brand.slice(0, -strengthNumber.length)) && brand.endsWith(strengthNumber)) {
    brand = brand.slice(0, -strengthNumber.length - 1).trim() || brand;
  }
  if (!brand) {
    low = true;
    notes.push('no brand in product name');
  }

  let form = findForm(line1);
  if (!form) {
    form = findForm(line2);
    if (form) {
      medium = true;
      notes.push('form from composition');
    }
  }
  const dosageFormEnum: DosageFormEnum = form?.form ?? 'OTHER';
  if (dosageFormEnum === 'OTHER') {
    low = true;
    notes.push('unknown dosage form');
  }

  const generics: GenericParse = {
    names: composition.ingredients.map((i) => i.name),
    combination: composition.combination,
  };
  let genericNames = generics.names;
  let genericMatch: GenericMatch['method'] | null = null;
  if (composition.unread > 0) {
    low = true;
    notes.push('composition not fully read');
  }
  if (generics.combination) notes.push('combination');
  if (genericNames.length === 0) {
    low = true;
    notes.push('no generic');
  } else if (!generics.combination) {
    const match = matchGeneric(genericNames[0], existingGenerics);
    genericNames = [match.name];
    genericMatch = match.method;
    if (match.method === 'spelling') {
      medium = true;
      notes.push(`generic spelling "${generics.names[0]}" matched "${match.name}"`);
    }
  }

  const pricePkr = parsePrice(row.rawPrice);
  if (!pricePkr) {
    medium = true;
    notes.push('no price');
  }

  const manufacturer = row.rawManufacturer ? displayCase(collapse(row.rawManufacturer)) : null;
  if (!manufacturer) {
    low = true;
    notes.push('no manufacturer');
  }

  return {
    brand,
    strength,
    dosageForm: form?.word ?? null,
    dosageFormEnum,
    genericNames,
    genericRaw: line2 || null,
    genericMatch,
    combination: generics.combination,
    manufacturer,
    licenceType: row.licenceType,
    packSize: exportPackSize(row.rawPack, dosageFormEnum),
    packCount: packCount(row.rawPack),
    pricePkr,
    regNo: row.regNo ? collapse(row.regNo) : null,
    effectiveFrom: parseEffectiveDate(row.effectiveFrom),
    confidence: low ? 'LOW' : medium ? 'MEDIUM' : 'HIGH',
    notes,
  };
}
