// SPDX-License-Identifier: MPL-2.0
// /s/: a station shared from Soundfolk (soundfolk docs/16-sharing.md §5.1). A catalog station's
// name comes from Radio-Browser and it can be played here; a station added by hand shows the name
// the link gives and plays in the app only (§6.4).
import { LinkError, readFragment } from './link.js';
import {
  $,
  appOnly,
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

function domain(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Why the link cannot be read: in detail in English, in one line in the other languages. */
function linkProblem(error) {
  if (!(error instanceof LinkError)) return t().incomplete;
  return document.documentElement.lang === 'en' ? error.message : t()[error.reason];
}

async function show() {
  // A new link in the same page (hashchange): nothing of the last one stays.
  $('open').hidden = false;
  $('hint').hidden = true;
  document.title = t().pageTitle;
  setText($('meta'), '');
  stop();
  $('listen').replaceChildren();
  let link;
  try {
    link = readFragment('s', location.hash);
  } catch (error) {
    $('kicker').textContent = t().link;
    $('title').textContent = linkProblem(error);
    $('open').hidden = true;
    return;
  }
  if (!link) {
    $('kicker').textContent = t().link;
    $('title').textContent = t().incomplete;
    $('open').hidden = true;
    return;
  }
  setText($('note'), noteText(link));
  const item = link.item;

  if (item.kind === 'personal_station') {
    $('kicker').textContent = t().station;
    $('title').textContent = item.name;
    document.title = `${item.name} · Soundfolk`;
    setText($('meta'), t().personal(domain(item.url)));
    $('listen').replaceChildren(appOnly());
    return;
  }

  $('kicker').textContent = t().station;
  $('title').textContent = t().loading;
  let station;
  try {
    [station] = await stationsByUuid([item.id]);
  } catch {
    $('title').textContent = t().unnamed;
    setText($('meta'), t().down);
    return;
  }
  if (!station) {
    $('title').textContent = t().notFound;
    setText($('meta'), t().gone);
    $('open').hidden = true;
    return;
  }
  $('title').textContent = station.name;
  document.title = `${station.name} · Soundfolk`;
  setText($('meta'), stationMeta(station));
  const stream = playableStream(station);
  $('listen').replaceChildren(stream ? listenButton(stream, station.name) : appOnly());
}

translatePage();
setUpActions();
setUpGet();
show();
window.addEventListener('hashchange', show);
