// SPDX-License-Identifier: MPL-2.0
// /badge/ and /badge/fr/: a station finds itself in Radio-Browser, picks its badge and copies the
// HTML (soundfolk docs/16-sharing.md §7.1). Names from Radio-Browser are only ever set as text.
import { badge, badgeHtml, host } from './badge.js';
import { $, el, setText, stationMeta, stationsByName } from './page.js';

const TEXTS = {
  en: {
    searching: 'Searching…',
    none: 'No station found with this name.',
    down: 'Radio-Browser, the catalog of stations, does not answer right now. Try again in a moment.',
    short: 'Type at least 2 letters.',
    many: (n) => `The ${n} most played. Not there? Type more of the name.`,
    broken: 'marked as not working',
    choose: 'Choose',
    chooseName: (name) => `Choose ${name}`,
    copy: 'Copy the HTML',
    copied: '✓ HTML copied',
    select: 'Selected: copy it',
  },
  fr: {
    searching: 'Recherche…',
    none: 'Aucune radio trouvée avec ce nom.',
    down: 'Radio-Browser, le catalogue des radios, ne répond pas pour le moment. Réessayez dans un instant.',
    short: 'Tapez au moins 2 lettres.',
    many: (n) => `Les ${n} plus écoutées. La vôtre n’y est pas ? Précisez le nom.`,
    broken: 'signalée hors service',
    choose: 'Choisir',
    chooseName: (name) => `Choisir ${name}`,
    copy: 'Copier le HTML',
    copied: '✓ HTML copié',
    select: 'Sélectionné, à copier',
  },
};
const T = TEXTS[document.documentElement.lang] ?? TEXTS.en;
const LIMIT = 20;

/** The station chosen. */
let uuid = null;
/** The last search asked: an older one answering late is dropped. */
let lastSearch = 0;

function row(station) {
  const sub = [
    host(station.homepage),
    stationMeta(station),
    station.lastcheckok === 0 ? T.broken : '',
  ];
  const button = el('button', { class: 'button', type: 'button' }, T.choose);
  button.setAttribute('aria-label', T.chooseName(station.name));
  button.addEventListener('click', () => choose(station));
  return el(
    'li',
    {},
    el('span', { class: 'name' }, station.name),
    button,
    el('span', { class: 'sub' }, sub.filter(Boolean).join(' · ')),
  );
}

async function search(event) {
  event.preventDefault();
  const mine = ++lastSearch;
  const name = $('name').value.trim();
  $('results').replaceChildren();
  if ([...name].length < 2) return setText($('status'), T.short);
  setText($('status'), T.searching);
  let stations;
  try {
    stations = await stationsByName(name, LIMIT);
  } catch {
    if (mine === lastSearch) setText($('status'), T.down);
    return;
  }
  if (mine !== lastSearch) return;
  setText(
    $('status'),
    stations.length === 0 ? T.none : stations.length === LIMIT ? T.many(LIMIT) : '',
  );
  $('results').replaceChildren(...stations.map(row));
}

function choose(station) {
  uuid = station.stationuuid;
  $('station').textContent = station.name;
  $('make').hidden = false;
  show();
  $('make-title').focus();
}

const picked = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
const choice = () => ({
  lang: picked('lang'),
  theme: picked('theme'),
  size: Number(picked('size')),
});

function show() {
  const { path, alt, width, height } = badge(choice());
  $('preview').dataset.theme = picked('theme');
  $('preview').replaceChildren(
    el('a', { href: `/s/#${uuid}` }, el('img', { src: path, alt, width, height })),
  );
  $('html').textContent = badgeHtml({ uuid, ...choice() });
  $('copy').textContent = T.copy;
}

async function copy() {
  try {
    await navigator.clipboard.writeText($('html').textContent);
    $('copy').textContent = T.copied;
  } catch {
    // No access to the clipboard: the HTML is selected, ready to be copied by hand.
    getSelection().selectAllChildren($('html'));
    $('copy').textContent = T.select;
  }
}

$('search').addEventListener('submit', search);
$('options').addEventListener('change', show);
$('copy').addEventListener('click', copy);
