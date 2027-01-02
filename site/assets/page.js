// SPDX-License-Identifier: MPL-2.0
// What every page shares (soundfolk docs/16-sharing.md §5): Radio-Browser, listening in the page,
// Open in Soundfolk, Copy link and Get Soundfolk. Texts from a link or from Radio-Browser are
// only ever set as text, never as HTML.
import { LinkError, schemeLink } from './link.js';
import { t } from './texts.js';

/** Radio-Browser's mirrors, tried in order. They all serve CORS. */
const MIRRORS = [
  'https://all.api.radio-browser.info',
  'https://de1.api.radio-browser.info',
  'https://de2.api.radio-browser.info',
  'https://fi1.api.radio-browser.info',
];

/** An element with its text and attributes; children appended as nodes or text. */
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (name === 'class') node.className = value;
    else node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

export const $ = (id) => document.getElementById(id);

/** Sets a node's text, showing it only when there is some. */
export function setText(node, text) {
  node.textContent = text ?? '';
  node.hidden = !text;
}

/** Radio-Browser's answer to a query, from the first mirror that gives one. Throws when none
 *  does. */
async function askRadioBrowser(query) {
  let lastError;
  for (const mirror of MIRRORS) {
    try {
      const response = await fetch(mirror + query, {
        signal: AbortSignal.timeout(8000),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/** Catalog stations by UUID, in the order asked; the ones Radio-Browser no longer has are left
 *  out. Throws when no mirror answers. */
export async function stationsByUuid(uuids) {
  if (uuids.length === 0) return [];
  const found = await askRadioBrowser(
    `/json/stations/byuuid?uuids=${uuids.map(encodeURIComponent).join(',')}`,
  );
  const byId = new Map(found.map((s) => [String(s.stationuuid).toLowerCase(), s]));
  return uuids.map((id) => byId.get(id.toLowerCase())).filter(Boolean);
}

/** Catalog stations with `name` in their name, the most played first. Throws when no mirror
 *  answers. */
export const stationsByName = (name, limit) =>
  askRadioBrowser(
    `/json/stations/search?${new URLSearchParams({ name, limit, order: 'clickcount', reverse: 'true' })}`,
  );

/** The station's country in the page's language; the catalog gives it in English. */
export function countryName(station) {
  const lang = document.documentElement.lang;
  if (lang === 'en' || !/^[A-Z]{2}$/.test(station.countrycode ?? '')) return station.country;
  return new Intl.DisplayNames(lang, { type: 'region' }).of(station.countrycode);
}

/** What a station's line says under its name: country, codec and bitrate. */
export function stationMeta(station) {
  const parts = [];
  const country = countryName(station);
  if (country) parts.push(country);
  const codec = station.codec && station.codec !== 'UNKNOWN' ? station.codec : '';
  // Some entries give bits per second: no stream has more than a few hundred kbps.
  const bitrate = station.bitrate > 2000 ? Math.round(station.bitrate / 1000) : station.bitrate;
  if (codec && bitrate > 0) parts.push(`${codec} ${bitrate} kbps`);
  else if (codec) parts.push(codec);
  return parts.join(' · ');
}

/** The stream the page may play: a catalog station's own stream over https, never HLS (§5.2).
 *  A stream given as `http` is tried over `https` at the same address, which many servers also
 *  serve (an explicit port is the plain-text one: not tried). The address is still the
 *  catalog's, never one from a link (§6.4). */
export function playableStream(station) {
  const url = String(station.url_resolved || station.url || '');
  if (station.hls === 1 || /\.m3u8(\?|$)/i.test(url)) return null;
  if (url.startsWith('https://')) return url;
  if (/^http:\/\/[^/:]+(\/|$)/.test(url)) return `https://${url.slice('http://'.length)}`;
  return null;
}

// ── Listening in the page ───────────────────────────────────────────────────

const audio = new Audio();
audio.preload = 'none';
/** The button of the station playing, or loading. */
let current = null;

function label(button, playing) {
  button.textContent = playing ? t().stop : t().listen;
  button.setAttribute('aria-pressed', String(playing));
}

/** Stops what plays, if anything. */
export function stop() {
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  if (current) label(current, false);
  current = null;
}

audio.addEventListener('error', () => {
  if (!current || !audio.getAttribute('src')) return;
  const button = current;
  stop();
  // Not served over https, or in a format the browser does not play.
  button.replaceWith(appOnly());
});

/** A Listen button for a stream: one station plays at a time, and only after a click. */
export function listenButton(stream, name) {
  const button = el('button', { class: 'button listen', type: 'button' });
  button.title = t().listenTo(name);
  label(button, false);
  button.addEventListener('click', () => {
    if (current === button) return stop();
    stop();
    current = button;
    label(button, true);
    audio.src = stream;
    audio.play().catch(() => {
      if (current === button) audio.dispatchEvent(new Event('error'));
    });
  });
  return button;
}

/** What shows in place of Listen for a stream the page cannot play. */
export const appOnly = () => el('span', { class: 'muted' }, t().appOnly);

// ── Open in Soundfolk, Copy link ────────────────────────────────────────────

/** Wires the page's Open in Soundfolk and Copy link buttons. */
export function setUpActions() {
  const open = $('open');
  const hint = $('hint');
  open.href = schemeLink(location);
  window.addEventListener('hashchange', () => (open.href = schemeLink(location)));
  // `soundfolk://` not registered: the browser does nothing, and a page cannot tell. If the
  // page still has the focus a moment later, it says what to do (§5.3).
  open.addEventListener('click', () => {
    hint.hidden = true;
    let left = false;
    const away = () => (left = true);
    window.addEventListener('blur', away, { once: true });
    document.addEventListener('visibilitychange', away, { once: true });
    setTimeout(() => {
      window.removeEventListener('blur', away);
      document.removeEventListener('visibilitychange', away);
      if (!left && document.hasFocus()) hint.hidden = false;
    }, 2000);
  });

  const copy = $('copy');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copy.textContent = t().copied;
    } catch {
      copy.textContent = t().copyByHand;
    }
  });
}

// ── Get Soundfolk ───────────────────────────────────────────────────────────

/** The visitor's system, as far as the user agent tells: one of the release's packages, `mobile`
 *  or null. */
function system() {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(ua)))
    return 'mobile';
  if (/Windows/.test(ua)) return 'exe';
  if (/Mac OS X|Macintosh/.test(ua)) return 'dmg';
  if (/Linux|X11/.test(ua)) return 'deb';
  return null;
}

/** The packages; what is a key of texts.js is read when shown. */
const PACKAGE = {
  deb: {
    anchor: 'linux',
    label: 'forLinux',
    file: '.deb',
    install: 'installDeb',
    command: (asset) => `sudo apt install ./${asset?.name ?? 'Soundfolk_*_amd64.deb'}`,
  },
  exe: {
    anchor: 'windows',
    label: 'forWindows',
    file: 'installer',
    install: 'installExe',
    command: () => 'winget install Soundfolk.Soundfolk',
  },
  dmg: { anchor: 'macos', label: 'forMacos', file: 'diskImage', install: null },
};

/** Fills Get Soundfolk for the visitor's system (§5.3): the section on every page, and the
 *  home's Download button. The latest release is written by the site's build in /release.json:
 *  the page asks nothing of GitHub's API. */
export async function setUpGet() {
  const kind = system();
  let release = null;
  if (kind && kind !== 'mobile') {
    try {
      const response = await fetch('/release.json', { signal: AbortSignal.timeout(5000) });
      if (response.ok) release = await response.json();
    } catch {
      // The links to the download page are enough.
    }
  }
  const asset = release?.[kind];
  const wanted = PACKAGE[kind];
  const label = wanted && t()[wanted.label];
  // `.deb` is the same in every language.
  const file = wanted && (t()[wanted.file] ?? wanted.file);

  const primary = $('get-primary');
  const detail = $('get-detail');
  if (primary && wanted) {
    primary.textContent = t().downloadFor(label);
    if (asset) primary.href = asset.url;
    if (detail && release) detail.textContent = t().version(release.version, file);
  } else if (detail && kind === 'mobile') {
    detail.textContent = t().phoneShort;
  }

  const box = $('get-body');
  if (!box) return;
  if (!wanted) {
    box.replaceChildren(
      el('p', {}, kind === 'mobile' ? t().phone : t().systems),
      el('p', { class: 'muted' }, t().meantime),
      el('p', {}, el('a', { href: '/download/' }, t().allDownloads)),
    );
    return;
  }
  box.replaceChildren(
    el('p', {}, t().free(label)),
    el(
      'div',
      { class: 'actions' },
      el(
        'a',
        { class: 'button primary', href: asset?.url ?? `/download/#${wanted.anchor}` },
        release ? t().downloadVersion(release.version, file) : t().download,
      ),
    ),
    // Nothing rather than null, which replaceChildren() would write as text.
    ...(wanted.install
      ? [
          el(
            'p',
            { class: 'muted small' },
            t()[wanted.install],
            el('code', {}, wanted.command(asset)),
          ),
        ]
      : []),
    el(
      'p',
      { class: 'muted small' },
      el('a', { href: `/download/#${wanted.anchor}` }, t().installing),
      ' · ',
      el('a', { href: '/download/' }, t().otherSystems),
    ),
  );
}

/** Why the link cannot be read: in detail in English, in one line in the other languages. */
export function linkProblem(error) {
  if (!(error instanceof LinkError)) return t().incomplete;
  return document.documentElement.lang === 'en' ? error.message : t()[error.reason];
}

/** The sender and the track a link carries, as the app shows them. */
export function noteText(link) {
  if (!link) return '';
  if (link.from && link.track) return t().fromAndTrack(link.from, link.track);
  if (link.from) return t().from(link.from);
  if (link.track) return t().track(link.track);
  return '';
}
