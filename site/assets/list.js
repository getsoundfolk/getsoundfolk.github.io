// SPDX-License-Identifier: MPL-2.0
// /l/: a list shared from Soundfolk (soundfolk docs/16-sharing.md §5.1, §5.4).
// * A published list's own page, /l/<id>/, is written by the site's build with its stations: this
//   script only adds the Listen buttons and the sender's note, and translates it.
// * /l/#<id>, where 404.html sends a list published since the last build: read from lists.json.
// * /l/#n=…&s=…&p=…, a listener's own list: catalog stations from Radio-Browser, the ones added by
//   hand with the name the link gives (they play in the app only, §6.4).
import { readFragment } from './link.js';
import {
  $,
  appOnly,
  countryName,
  el,
  linkProblem,
  listenButton,
  noteText,
  playableStream,
  setText,
  setUpActions,
  setUpGet,
  stationMeta,
  stop,
  stationsByUuid,
} from './page.js';
import { t, translatePage } from './texts.js';

const LISTS = '/soundfolk-stations/v1/lists.json';

function domain(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** A station's line: its name, what is known of it, and Listen when the page can play it. */
function row(name, sub, stream) {
  return el(
    'li',
    {},
    el('span', { class: 'name' }, name),
    sub ? el('span', { class: 'sub' }, sub) : null,
    stream ? listenButton(stream, name) : appOnly(),
  );
}

/** "by @a, @b" in the page's language, each login a link to its GitHub profile. */
function showCurators(curators) {
  const meta = $('meta');
  const parts = (curators ?? []).flatMap((c, i) => [
    i ? ', ' : `${t().by} `,
    el('a', { href: `https://github.com/${encodeURIComponent(c)}`, rel: 'noopener' }, `@${c}`),
  ]);
  meta.replaceChildren(...parts);
  meta.hidden = !parts.length;
}

function failed(title, text) {
  $('kicker').textContent = t().link;
  $('title').textContent = title;
  setText($('meta'), text);
  $('stations').replaceChildren();
}

async function catalogRows(uuids) {
  const found = await stationsByUuid(uuids);
  const rows = found.map((s) => row(s.name, stationMeta(s), playableStream(s)));
  return { rows, missing: uuids.length - found.length };
}

const missingText = (missing) => (missing > 0 ? t().missing(missing) : '');

async function showPersonal(item) {
  $('kicker').textContent = t().personalList;
  $('title').textContent = item.title;
  document.title = `${item.title} · Soundfolk`;
  const count = item.stations.length + item.personal.length;
  setText($('meta'), t().stations(count));
  const personal = item.personal.map((p) => row(p.name, t().byHand(domain(p.url)), null));
  try {
    const { rows, missing } = await catalogRows(item.stations);
    $('stations').replaceChildren(...rows, ...personal);
    setText($('missing'), missingText(missing));
  } catch {
    $('stations').replaceChildren(...personal);
    setText($('missing'), t().down);
  }
}

async function showPublished(id) {
  $('kicker').textContent = t().list;
  $('title').textContent = t().loading;
  let list;
  try {
    const response = await fetch(LISTS, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    list = (await response.json()).lists.find((l) => l.id === id);
  } catch {
    return failed(t().unnamedList, t().listsDown);
  }
  if (!list) {
    $('open').hidden = true;
    return failed(t().listNotFound, t().listGone);
  }
  $('title').textContent = list.title;
  document.title = `${list.title} · Soundfolk`;
  setText($('description'), list.description);
  showCurators(list.curators);
  try {
    const { rows, missing } = await catalogRows(list.items.map((i) => i.uuid));
    $('stations').replaceChildren(...rows);
    setText($('missing'), missingText(missing));
  } catch {
    setText($('missing'), t().down);
  }
}

async function show() {
  // A page written by the build: its stations are there, they only need their buttons.
  const built = document.body.dataset.list;
  // A new link in the same page (hashchange): nothing of the last one stays.
  $('open').hidden = false;
  $('hint').hidden = true;
  if (!built) {
    document.title = t().listPageTitle;
    setText($('description'), '');
    setText($('meta'), '');
    setText($('missing'), '');
    stop();
    $('stations').replaceChildren();
  }
  let link;
  try {
    link = readFragment('l', location.hash, built ?? null);
  } catch (error) {
    if (built) link = null;
    else {
      $('open').hidden = true;
      return failed(linkProblem(error), '');
    }
  }
  setText($('note'), noteText(link));
  if (built) return;
  if (!link) {
    $('open').hidden = true;
    return failed(t().incomplete, '');
  }
  if (link.item.kind === 'personal_list') return showPersonal(link.item);
  return showPublished(link.item.id);
}

/** Listen buttons on a built page's rows (`data-stream`, written by the build). */
function wireBuiltRows() {
  for (const li of document.querySelectorAll('#stations li[data-stream]')) {
    if (!li.dataset.stream.startsWith('https://')) continue;
    const name = li.querySelector('.name')?.textContent ?? '';
    li.querySelector('.muted')?.remove();
    li.append(listenButton(li.dataset.stream, name));
  }
}

/** What the build wrote in English on a list's own page and is more than a text of texts.js. */
function translateBuiltRows() {
  for (const node of document.querySelectorAll('[data-country]')) {
    node.textContent = countryName({
      country: node.textContent,
      countrycode: node.dataset.country,
    });
  }
  const missing = $('missing');
  if (missing.dataset.count) missing.textContent = missingText(Number(missing.dataset.count));
}

translatePage();
translateBuiltRows();
setUpActions();
setUpGet();
wireBuiltRows();
show();
window.addEventListener('hashchange', show);
