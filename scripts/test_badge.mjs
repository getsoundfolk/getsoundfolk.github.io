// SPDX-License-Identifier: MPL-2.0
// Tests of site/assets/badge.js. Run with `node --test scripts/`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LANGS, SIZES, THEMES, badge, badgeHtml, host } from '../site/assets/badge.js';

const FIP = '7b6aca3d-dfa3-47dd-9f57-820b04c3f339';

test('the HTML to paste, whole', () => {
  assert.equal(
    badgeHtml({ uuid: FIP, lang: 'fr', theme: 'light', size: 48 }),
    `<a href="https://getsoundfolk.github.io/s/#${FIP}"><img src="https://getsoundfolk.github.io/assets/badges/listen-light-fr.svg" alt="Écouter avec Soundfolk" width="253" height="48"></a>`,
  );
  assert.equal(
    badgeHtml({ uuid: FIP.toUpperCase(), lang: 'en', theme: 'dark', size: 32 }),
    `<a href="https://getsoundfolk.github.io/s/#${FIP}"><img src="https://getsoundfolk.github.io/assets/badges/listen-dark-en.svg" alt="Listen with Soundfolk" width="161" height="32"></a>`,
  );
});

test('only a UUID and known choices get into the HTML', () => {
  const good = { uuid: FIP, lang: 'fr', theme: 'light', size: 48 };
  for (const wrong of [
    { uuid: `${FIP}"><script>` },
    { uuid: '' },
    { uuid: undefined },
    { lang: 'de' },
    { lang: 'toString' },
    { theme: '"' },
    { size: 47 },
  ]) {
    assert.throws(() => badgeHtml({ ...good, ...wrong }), RangeError, JSON.stringify(wrong));
  }
});

test('every badge is a file of the site, with the size and the text the HTML gives', () => {
  for (const lang of LANGS) {
    for (const theme of THEMES) {
      const { path, alt, width, height } = badge({ lang, theme, size: SIZES[0] });
      const svg = readFileSync(new URL(`../site${path}`, import.meta.url), 'utf8');
      assert.ok(svg.includes(`width="${width}" height="${height}"`), path);
      assert.ok(svg.includes(`aria-label="${alt}"`), path);
    }
  }
});

test("a station's website, to tell apart stations of the same name", () => {
  assert.equal(host('https://www.radiofrance.fr/fip'), 'radiofrance.fr');
  assert.equal(host('not an address'), '');
  assert.equal(host(''), '');
  assert.equal(host('javascript:alert(1)'), '');
});
