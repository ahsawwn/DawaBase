import { BaseHttpAdapter, SourceFetchError, USER_AGENT } from '../../src/adapters/base-http-adapter';
import { CSV_COLUMNS, toCsv } from '../../src/adapters/csv';
import { cleanBrand, formatStrength, isCombination, mapDosageForm } from '../../src/adapters/normalize';

describe('normalize', () => {
  it.each([
    ['25mg', '25 mg'],
    ['250mg/5ml', '250 mg/5 ml'],
    ['2.5mg/5mL', '2.5 mg/5 ml'],
    ['0.4 MG', '0.4 mg'],
    ['1 %', '1%'],
    ['200,000 IU', '200,000 IU'],
  ])('formats strength %s as %s', (raw, expected) => {
    expect(formatStrength(raw)).toBe(expected);
  });

  it.each([
    ['Cip Val 250mg Tablets', 'TABLET'],
    ['Each film-coated tablet contains', 'TABLET'],
    ['Capsules', 'CAPSULE'],
    ['Syrup 125mg/5ml', 'SYRUP'],
    ['Zentel Suspension', 'SUSPENSION'],
    ['Granules', undefined],
    ['Injectable', undefined],
    ['Paed Drops', undefined],
  ])('maps %s to %s', (text, form) => {
    expect(mapDosageForm(text)).toBe(form);
  });

  it('removes trademark signs', () => {
    expect(cleanBrand(' Risek® ')).toBe('Risek');
    expect(cleanBrand('Resmirom™')).toBe('Resmirom');
  });

  it('detects combinations', () => {
    expect(isCombination('Ampicillin Trihydrate 125mg, Cloxacillin Sodium 125mg')).toBe(true);
    expect(isCombination('40mg + 12.5mg')).toBe(true);
    expect(isCombination('Amoxycillin 500mg; Clavulanic Acid 125mg')).toBe(true);
    expect(isCombination('Cephalexin 125mg/1.25ml')).toBe(false);
    expect(isCombination('Omeprazole')).toBe(false);
  });
});

describe('toCsv', () => {
  it('writes the curated column order and quotes only when needed', () => {
    const csv = toCsv(
      [
        {
          name: 'Risek',
          generic: 'Omeprazole',
          manufacturer: 'Getz Pharma',
          dosageForm: 'CAPSULE',
          strength: '20 mg',
          sourceCode: 'manufacturer-getz',
          sourceUrl: 'https://getzpharma.com/product/risek/',
        },
        {
          name: 'Brand, "Quoted"',
          manufacturer: 'X',
          dosageForm: 'TABLET',
          strength: '1 mg',
          sourceCode: 'drap',
        },
      ],
      ['generated'],
    );
    expect(csv.split('\n')).toEqual([
      '# generated',
      CSV_COLUMNS.join(','),
      'Risek,Omeprazole,Getz Pharma,,CAPSULE,20 mg,,,,manufacturer-getz,,https://getzpharma.com/product/risek/',
      '"Brand, ""Quoted""",,X,,TABLET,1 mg,,,,drap,,',
      '',
    ]);
  });
});

class TestAdapter extends BaseHttpAdapter {
  readonly crawlDelayMs = 10_000;
  calls: string[] = [];
  sleeps: number[] = [];
  responses: Array<{ status: number; body: string }> = [];

  constructor() {
    super();
    this.fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
      this.calls.push(`${String(input)} ${(init?.headers as Record<string, string>)['User-Agent']}`);
      const next = this.responses.shift() ?? { status: 200, body: 'ok' };
      return new Response(next.body, { status: next.status });
    }) as typeof fetch;
    this.sleep = async (ms: number) => {
      this.sleeps.push(ms);
    };
  }

  fetchPage(url: string) {
    return this.get(url);
  }
}

describe('BaseHttpAdapter', () => {
  it('identifies itself and waits the crawl delay between requests', async () => {
    const a = new TestAdapter();
    await a.fetchPage('https://example.test/a');
    await a.fetchPage('https://example.test/b');
    expect(a.calls).toEqual([
      `https://example.test/a ${USER_AGENT}`,
      `https://example.test/b ${USER_AGENT}`,
    ]);
    expect(a.sleeps).toHaveLength(1);
    expect(a.sleeps[0]).toBeGreaterThan(9_000);
  });

  it('retries once on 5xx', async () => {
    const a = new TestAdapter();
    a.responses = [{ status: 503, body: 'busy' }, { status: 200, body: 'fine' }];
    await expect(a.fetchPage('https://example.test/')).resolves.toMatchObject({ status: 200, body: 'fine' });
    expect(a.calls).toHaveLength(2);
  });

  it('throws after a second 5xx, and on 4xx without retrying', async () => {
    const a = new TestAdapter();
    a.responses = [{ status: 503, body: '' }, { status: 503, body: '' }];
    await expect(a.fetchPage('https://example.test/')).rejects.toThrow(SourceFetchError);

    const b = new TestAdapter();
    b.responses = [{ status: 404, body: '' }];
    await expect(b.fetchPage('https://example.test/x')).rejects.toThrow('returned HTTP 404');
    expect(b.calls).toHaveLength(1);
  });
});
