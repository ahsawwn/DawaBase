import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EMPTY_TEXT, localDatabaseUrl, planGenericTexts, readWantedTexts, type CurrentGeneric, type WantedText } from '../src/generic-texts';
import { openStaging } from '../src/staging';

const wanted = (genericId: number, genericName: string, indications: string | null, sideEffects: string | null = null): WantedText => ({
  genericId,
  genericName,
  ...EMPTY_TEXT,
  indications,
  indicationsSource: indications ? 'dawaai' : null,
  indicationsSourceUrl: indications ? `https://dawaai.pk/${genericId}` : null,
  sideEffects,
  sideEffectsSource: sideEffects ? 'dvago' : null,
  sideEffectsSourceUrl: sideEffects ? `https://www.dvago.pk/p/${genericId}` : null,
});

const current = (id: number, name: string, text: Partial<WantedText> = {}): CurrentGeneric => {
  const { genericId: _id, genericName: _name, ...rest } = { genericId: 0, genericName: '', ...text };
  return { id, name, ...EMPTY_TEXT, ...rest };
};

describe('readWantedTexts', () => {
  it('folds the two fields of a generic into one entry with their own sources', () => {
    const db = openStaging(':memory:');
    // Only the reader is under test: no crawl records behind record_id.
    db.exec('PRAGMA foreign_keys = OFF');
    const insert = db.prepare(
      `INSERT INTO generic_texts (generic_id, generic_name, field, value, source, source_url, record_id, support, variants, decided_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, 1, 1, '2026-12-27')`,
    );
    insert.run(5, 'Atenolol', 'indications', 'High blood pressure.', 'dawaai', 'https://dawaai.pk/a');
    insert.run(5, 'Atenolol', 'side_effects', 'Cold hands, tiredness.', 'dvago', 'https://www.dvago.pk/p/a');
    assert.deepEqual(readWantedTexts(db), [
      {
        genericId: 5,
        genericName: 'Atenolol',
        indications: 'High blood pressure.',
        indicationsSource: 'dawaai',
        indicationsSourceUrl: 'https://dawaai.pk/a',
        sideEffects: 'Cold hands, tiredness.',
        sideEffectsSource: 'dvago',
        sideEffectsSourceUrl: 'https://www.dvago.pk/p/a',
      },
    ]);
  });
});

describe('planGenericTexts', () => {
  it('sets new text, changes old text, clears text staging dropped, and skips what is already right', () => {
    const plan = planGenericTexts(
      [wanted(1, 'Atenolol', 'High blood pressure.'), wanted(2, 'Cefixime', 'Infections.', 'Diarrhoea.'), wanted(4, 'Ibuprofen', 'Pain.')],
      [
        current(1, 'Atenolol'),
        current(2, 'Cefixime', { ...wanted(2, 'Cefixime', 'Old text.') }),
        current(3, 'Dapsone', { ...wanted(3, 'Dapsone', 'Leprosy.') }),
        current(4, 'Ibuprofen', { ...wanted(4, 'Ibuprofen', 'Pain.') }),
        current(5, 'Zinc'),
      ],
    );
    assert.deepEqual(
      plan.updates.map((u) => [u.id, u.kind]),
      [[1, 'set'], [2, 'change'], [3, 'clear']],
    );
    assert.equal(plan.updates[1].text.sideEffects, 'Diarrhoea.');
    assert.equal(plan.updates[1].text.sideEffectsSource, 'dvago');
    assert.deepEqual(plan.updates[2].text, EMPTY_TEXT);
    assert.equal(plan.unchanged, 1);
    assert.deepEqual(plan.missing, []);
  });

  it('reports a staging generic that is missing or named differently, and does not write it', () => {
    const plan = planGenericTexts([wanted(1, 'Atenolol', 'High blood pressure.'), wanted(9, 'Nothing', 'Text.')], [current(1, 'Metoprolol')]);
    assert.deepEqual(plan.missing, [
      { genericId: 1, genericName: 'Atenolol', found: 'Metoprolol' },
      { genericId: 9, genericName: 'Nothing', found: null },
    ]);
    assert.deepEqual(plan.updates, []);
  });
});

describe('localDatabaseUrl', () => {
  it('accepts a local database and drops the Prisma schema parameter', () => {
    assert.equal(localDatabaseUrl('postgresql://u:p@localhost:5432/dawabase?schema=public'), 'postgresql://u:p@localhost:5432/dawabase');
    assert.equal(localDatabaseUrl('postgresql://u:p@127.0.0.1/dawabase'), 'postgresql://u:p@127.0.0.1/dawabase');
  });

  it('refuses any other host, without printing the password', () => {
    assert.throws(
      () => localDatabaseUrl('postgresql://u:secret@dpg-abc.oregon-postgres.render.com/dawabase'),
      (e: Error) => /refusing to write to dpg-abc\.oregon-postgres\.render\.com\/dawabase/.test(e.message) && !e.message.includes('secret'),
    );
  });
});
