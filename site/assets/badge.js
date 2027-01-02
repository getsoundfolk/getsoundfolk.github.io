// SPDX-License-Identifier: MPL-2.0
// The "Listen with Soundfolk" badge and the HTML a station pastes on its website (soundfolk
// docs/16-sharing.md §7.1). That HTML ends up on other people's sites: only a UUID and the
// choices below get into it, never a text from Radio-Browser.
import { isUuid } from './link.js';

const SITE = 'https://getsoundfolk.github.io';

/** The badges' text, and their width when 48 px high (the SVG files' own size). */
const BADGES = {
  en: { alt: 'Listen with Soundfolk', width: 242 },
  fr: { alt: 'Écouter avec Soundfolk', width: 253 },
};
const HEIGHT = 48;

export const LANGS = Object.keys(BADGES);
export const THEMES = ['light', 'dark'];
export const SIZES = [HEIGHT, 32];

/** A badge's file, text and size. Throws a `RangeError` for a choice that does not exist. */
export function badge({ lang, theme, size }) {
  if (!LANGS.includes(lang)) throw new RangeError('unknown language');
  if (!THEMES.includes(theme)) throw new RangeError('unknown theme');
  if (!SIZES.includes(size)) throw new RangeError('unknown size');
  const { alt, width } = BADGES[lang];
  return {
    path: `/assets/badges/listen-${theme}-${lang}.svg`,
    alt,
    width: Math.round((width * size) / HEIGHT),
    height: size,
  };
}

/** The HTML to paste. On one line: a line break in the link would show as an underlined space. */
export function badgeHtml({ uuid, ...choice }) {
  if (!isUuid(uuid)) throw new RangeError('not a station id');
  const { path, alt, width, height } = badge(choice);
  return `<a href="${SITE}/s/#${uuid.toLowerCase()}"><img src="${SITE}${path}" alt="${alt}" width="${width}" height="${height}"></a>`;
}

/** A website's host without `www.`, or nothing when the address is not a web one. */
export function host(address) {
  try {
    const url = new URL(address);
    return /^https?:$/.test(url.protocol) ? url.host.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
}
