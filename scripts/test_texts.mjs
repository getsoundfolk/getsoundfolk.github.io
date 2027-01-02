// SPDX-License-Identifier: MPL-2.0
// Tests of site/assets/texts.js. Run with `node --test scripts/`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LinkError, readFragment } from '../site/assets/link.js';
import { TEXTS, pickLang } from '../site/assets/texts.js';

test("the browser's first language the page has", () => {
  assert.equal(pickLang(['fr-FR', 'en']), 'fr');
  assert.equal(pickLang(['FR']), 'fr');
  assert.equal(pickLang(['en-US', 'fr']), 'en');
  assert.equal(pickLang(['de', 'fr-CA', 'en']), 'fr');
  assert.equal(pickLang(['de']), 'en');
  assert.equal(pickLang(['fry']), 'en');
  assert.equal(pickLang([]), 'en');
  assert.equal(pickLang(undefined), 'en');
});

/** The keys of a language's texts, with what each is: a text, or one made from n values. */
const shape = (texts) =>
  Object.entries(texts)
    .map(([key, text]) => `${key}:${typeof text}:${text.length * (typeof text === 'function')}`)
    .sort();

test('the same texts in every language', () => {
  assert.deepEqual(shape(TEXTS.fr), shape(TEXTS.en));
});

test('every text a page asks for exists', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const asked = [
    ...read('scripts/build.py').matchAll(/data-t="(\w+)"/g),
    ...['page', 'station', 'list'].flatMap((f) => [
      ...read(`site/assets/${f}.js`).matchAll(/\bt\(\)\.(\w+)/g),
    ]),
  ].map((m) => m[1]);
  assert.ok(asked.length > 10);
  for (const key of asked) assert.ok(key in TEXTS.en, key);
});

test('a link that cannot be read says why, to be told in any language', () => {
  const reason = (hash) => {
    try {
      readFragment('s', hash);
    } catch (error) {
      assert.ok(error instanceof LinkError);
      return error.reason;
    }
  };
  assert.equal(reason('#nope'), 'incomplete');
  assert.equal(reason('#v=2&id=x'), 'newer');
});

test('how many stations, in words', () => {
  const { en, fr } = TEXTS;
  assert.equal(en.stations(1), '1 station');
  assert.equal(en.stations(2), '2 stations');
  assert.equal(fr.stations(1), '1 radio');
  assert.equal(fr.stations(2), '2 radios');
  assert.equal(en.missing(1), 'One of its stations is no longer in the catalog.');
  assert.equal(en.missing(3), '3 of its stations are no longer in the catalog.');
  assert.equal(fr.missing(1), 'Une de ses radios n’est plus dans le catalogue.');
  assert.equal(fr.missing(3), '3 de ses radios ne sont plus dans le catalogue.');
});
