// SPDX-License-Identifier: MPL-2.0
// The texts the pages' scripts write, in each language. A page takes those of its `lang`; the
// station and list pages (/s/, /l/) first set it to the browser's (soundfolk docs/16-sharing.md
// §5.1). The other pages are in English until they are translated.

export const TEXTS = {
  en: {
    // The station page.
    pageTitle: 'A station on Soundfolk',
    station: 'Station',
    link: 'Soundfolk link',
    loading: 'Loading…',
    incomplete: 'This link is incomplete.',
    newer: 'This link was made by a newer Soundfolk.',
    unnamed: 'A Soundfolk station',
    down: 'Radio-Browser, the catalog of stations, does not answer right now.',
    notFound: 'Station not found',
    gone: 'This station is no longer in the catalog.',
    personal: (domain) => `Stream from ${domain} · added by hand, not in the catalog`,
    fromAndTrack: (from, track) => `${from} was listening to ${track}`,
    from: (from) => `Sent by ${from}`,
    track: (track) => `On air when the link was made: ${track}`,
    // The list pages.
    listPageTitle: 'A list on Soundfolk',
    list: 'List',
    personalList: 'A listener’s list',
    unnamedList: 'A Soundfolk list',
    by: 'by',
    stations: (n) => `${n} ${n === 1 ? 'station' : 'stations'}`,
    missing: (n) =>
      n === 1
        ? 'One of its stations is no longer in the catalog.'
        : `${n} of its stations are no longer in the catalog.`,
    byHand: (domain) => `${domain} · added by hand`,
    listsDown: 'The lists cannot be read right now.',
    listNotFound: 'List not found',
    listGone: 'This list is not published: it was removed, or it is not merged yet.',
    // The buttons.
    listen: '▶ Listen',
    stop: '■ Stop',
    listenTo: (name) => `Listen to ${name}`,
    appOnly: 'Plays in the Soundfolk app',
    open: 'Open in Soundfolk',
    hint: 'Nothing happened? Get Soundfolk below, or paste the link in its search.',
    copy: 'Copy link',
    copied: '✓ Link copied',
    copyByHand: 'Copy it from the address bar',
    // Get Soundfolk.
    get: 'Get Soundfolk',
    tagline: 'Web radios from around the world, in a free app for Linux, Windows and macOS.',
    download: 'Download Soundfolk',
    downloadVersion: (version, file) => `Download Soundfolk ${version} (${file})`,
    downloadFor: (system) => `Download ${system}`,
    version: (version, file) => `Version ${version}, ${file}. Free software, under the MPL-2.0.`,
    phoneShort: 'Soundfolk runs on computers for now; apps for phones are to come.',
    phone:
      'Soundfolk runs on Linux, Windows and macOS computers for now, with apps for phones to come.',
    systems: 'Soundfolk runs on Linux, Windows and macOS.',
    meantime: 'Listen here in the meantime, or send the link to your computer.',
    allDownloads: 'All downloads',
    free: (system) => `Free software ${system}, without ads or tracking.`,
    installing: 'Installing',
    otherSystems: 'Other systems',
    forLinux: 'for Linux',
    forWindows: 'for Windows',
    forMacos: 'for macOS',
    installer: 'installer',
    diskImage: 'disk image',
    installDeb: 'Open the file to install it, or: ',
    installExe: 'Or from a terminal: ',
  },
  fr: {
    pageTitle: 'Une radio sur Soundfolk',
    station: 'Radio',
    link: 'Lien Soundfolk',
    loading: 'Chargement…',
    incomplete: 'Ce lien est incomplet.',
    newer: 'Ce lien a été créé par une version plus récente de Soundfolk.',
    unnamed: 'Une radio sur Soundfolk',
    down: 'Radio-Browser, le catalogue des radios, ne répond pas pour le moment.',
    notFound: 'Radio introuvable',
    gone: 'Cette radio n’est plus dans le catalogue.',
    personal: (domain) => `Flux de ${domain} · ajoutée à la main, absente du catalogue`,
    fromAndTrack: (from, track) => `${from} écoutait ${track}`,
    from: (from) => `Envoyé par ${from}`,
    track: (track) => `À l’antenne quand le lien a été créé\u00a0: ${track}`,
    listPageTitle: 'Une liste sur Soundfolk',
    list: 'Liste',
    personalList: 'La liste d’un auditeur',
    unnamedList: 'Une liste sur Soundfolk',
    by: 'par',
    stations: (n) => `${n} ${n === 1 ? 'radio' : 'radios'}`,
    missing: (n) =>
      n === 1
        ? 'Une de ses radios n’est plus dans le catalogue.'
        : `${n} de ses radios ne sont plus dans le catalogue.`,
    byHand: (domain) => `${domain} · ajoutée à la main`,
    listsDown: 'Les listes ne peuvent pas être lues pour le moment.',
    listNotFound: 'Liste introuvable',
    listGone:
      'Cette liste n’est pas publiée\u00a0: elle a été retirée, ou n’est pas encore validée.',
    listen: '▶ Écouter',
    stop: '■ Arrêter',
    listenTo: (name) => `Écouter ${name}`,
    appOnly: 'S’écoute dans l’application Soundfolk',
    open: 'Ouvrir dans Soundfolk',
    hint: 'Rien ne s’est ouvert\u00a0? Installez Soundfolk ci-dessous, ou collez le lien dans sa recherche.',
    copy: 'Copier le lien',
    copied: '✓ Lien copié',
    copyByHand: 'À copier dans la barre d’adresse',
    get: 'Installer Soundfolk',
    tagline:
      'Les webradios du monde entier, dans une application gratuite pour Linux, Windows et macOS.',
    download: 'Télécharger Soundfolk',
    downloadVersion: (version, file) => `Télécharger Soundfolk ${version} (${file})`,
    downloadFor: (system) => `Télécharger ${system}`,
    version: (version, file) => `Version ${version}, ${file}. Logiciel libre, sous MPL-2.0.`,
    phoneShort:
      'Soundfolk fonctionne sur ordinateur pour l’instant\u00a0; les applications mobiles viendront.',
    phone:
      'Soundfolk fonctionne pour l’instant sur les ordinateurs Linux, Windows et macOS\u00a0; les applications mobiles viendront.',
    systems: 'Soundfolk fonctionne sur Linux, Windows et macOS.',
    meantime: 'En attendant, écoutez ici ou envoyez le lien vers votre ordinateur.',
    allDownloads: 'Tous les téléchargements',
    free: (system) => `Logiciel libre ${system}, sans pub ni pistage.`,
    installing: 'Installation',
    otherSystems: 'Autres systèmes',
    forLinux: 'pour Linux',
    forWindows: 'pour Windows',
    forMacos: 'pour macOS',
    installer: 'installateur',
    diskImage: 'image disque',
    installDeb: 'Ouvrez le fichier pour l’installer, ou\u00a0: ',
    installExe: 'Ou depuis un terminal\u00a0: ',
  },
};

/** The first of the browser's languages there are texts in, or English. */
export function pickLang(languages) {
  for (const language of languages ?? []) {
    const code = language.toLowerCase().split('-')[0];
    if (Object.hasOwn(TEXTS, code)) return code;
  }
  return 'en';
}

/** The texts of the page's language. */
export const t = () => TEXTS[document.documentElement.lang] ?? TEXTS.en;

/** Turns the page to the browser's language: its `lang`, and the texts the build wrote in
 *  English, marked `data-t`. */
export function translatePage() {
  document.documentElement.lang = pickLang(navigator.languages);
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t()[node.dataset.t];
}
