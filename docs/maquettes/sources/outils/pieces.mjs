// Les morceaux communs aux écrans : icônes, onglets, plaques, profil, boutons.
import fs from 'node:fs';
import path from 'node:path';
import { SOURCES } from './navigateur.mjs';
import { trace, profil, vignette } from './traces.mjs';

const memoire = new Map();
const lit = (f) => { if (!memoire.has(f)) memoire.set(f, fs.readFileSync(path.join(SOURCES, f), 'utf8')); return memoire.get(f); };
/** Une icône Material Symbols (Rounded, graisse 500). Suffixe « -plein » pour la version pleine. */
export function ic(nom, t = 24, style = '') {
  const d = lit(`icones/${nom}.svg`).match(/ d="([^"]+)"/)[1];
  return `<svg aria-hidden="true" width="${t}" height="${t}" viewBox="0 -960 960 960" fill="currentColor"${style ? ` style="${style}"` : ''}><path d="${d}"/></svg>`;
}
/** Un bouton fait d'une seule icône, avec son nom pour TalkBack. */
export const bi = (nom, etiquette, t = 24, zone = 48, style = '') => `<button class="icone" aria-label="${etiquette}" style="width:${zone}px;height:${zone}px;${style}">${ic(nom, t)}</button>`;
/** Le titre d'un écran que la carte ou le chiffre suffit à reconnaître : TalkBack le lit, l'écran ne le montre pas. */
export const titreCache = (t) => `<h1 class="cache">${t}</h1>`;

const ONGLETS = [['Accueil', 'home'], ['Itinéraires', 'route'], ['Rouler', 'directions_bike'], ['Moi', 'account_circle']];
/** La barre du bas, à quatre onglets jusqu'au jalon 11. */
export function onglets(ouvert, enBas = true) {
  const cases = ONGLETS.map(([nom, icone]) => {
    const oui = nom === ouvert; const plein = oui && nom !== 'Rouler' ? '-plein' : '';
    return `<a class="${nom === 'Rouler' ? 'rouler' : ''} ${oui ? 'ouvert' : ''}"${oui ? ' aria-current="page"' : ''}>${ic(icone + plein, 27)}${nom}</a>`;
  }).join('');
  return `<nav class="onglets" style="${enBas ? 'position:absolute;left:0;right:0;bottom:0' : ''}">${cases}</nav>`;
}
/** Les onglets sur le côté gauche, pour les tablettes. */
export function ongletsCote(ouvert) {
  const cases = ONGLETS.map(([nom, icone]) => {
    const oui = nom === ouvert; const rouler = nom === 'Rouler'; const plein = oui && !rouler ? '-plein' : '';
    return `<a${oui ? ' aria-current="page"' : ''} style="position:relative;height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:${oui || rouler ? 700 : 500} 13px/16px Archivo;font-stretch:87.5%;${rouler ? 'background:var(--vif);color:var(--sur-vif)' : `color:var(${oui ? '--texte' : '--texte2'})`}">${ic(icone + plein, 28)}${nom}${rouler && oui ? '<span style="position:absolute;left:4px;top:50%;width:4px;height:30px;margin-top:-15px;background:var(--sur-vif)"></span>' : ''}</a>`;
  }).join('');
  return `<nav style="position:absolute;left:0;top:0;bottom:0;width:92px;padding-top:112px;background:var(--bloc);border-right:1px solid var(--filet)"><img src="/logo-288.webp" alt="VeloGo" width="52" height="52" style="position:absolute;left:20px;top:32px">${cases}</nav>`;
}

export const fleche = ic('chevron_right', 24, 'color:var(--texte2)');
export const tete = (titre, droite = '') => `<div class="tete"><h2 class="titre2">${titre}</h2>${droite ? `<span class="legende">${droite}</span>` : ''}</div>`;
/** Une page qui défile, montrée en entier : 844 dp au moins, la barre d'onglets en bas. */
export const page = (corps, onglet) => `<div class="ecran" style="min-height:844px;padding-bottom:${onglet ? 96 : 24}px">${corps}${onglet ? onglets(onglet) : ''}</div>`;
export const barreRetour = (titre, droite = '') => `<div class="barre retour">${bi('arrow_back', 'Retour')}<h1 class="titre" style="flex:1">${titre}</h1>${droite}</div>`;
/** Une ligne qui ouvre un autre écran. */
export const lien = (nom, valeur = '', { icone, dessous = '' } = {}) => `<a class="ligne" style="padding-right:8px">${icone ? ic(icone) : ''}<span class="corps"><span class="nom" style="display:block">${nom}</span>${dessous ? `<span class="legende">${dessous}</span>` : ''}</span><span class="semi second tnum">${valeur}</span>${fleche}</a>`;
/** La forme d'un tracé, dans un carré. */
export const vignetteTrace = (nom, t = 64, couleur = 'var(--bleu)') => `<svg aria-hidden="true" width="${t}" height="${t}" viewBox="0 0 64 64" style="background:var(--doux)"><path d="${vignette(trace(nom))}" fill="none" stroke="${couleur}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
/**
 * Le panneau sous une carte, à `haut` dp du bord. `dessus` : ce qui est posé sur la carte juste au-dessus de lui (boutons,
 * mention, profil), placé depuis son bord, pour monter avec lui quand les textes agrandis le font grandir.
 */
export const sousCarte = (haut, corps, { onglet, dessus = '' } = {}) => `<div class="sous-carte ${onglet ? 'avec-onglets' : ''}" style="top:${haut}px">${dessus}${corps}${onglet ? onglets(onglet) : ''}</div>`;

/** Une carte photographiée par cartes.mjs. */
export function carte(T, nom, { l, h, style = '', alt = 'Carte' } = {}) {
  const j = reperes(nom);
  return `<img class="fond-carte" alt="${alt}" src="/cartes/${nom}-${T.nom}.webp" width="${l ?? j.l}" height="${h ?? j.h}" style="${style}">`;
}
export const reperes = (nom) => JSON.parse(lit(`cartes/${nom}.json`));
export const MENTION = '© OpenMapTiles © OpenStreetMap, IGN';
/** La mention des sources : un appui ouvre la page de leurs droits. Sa zone de touche fait 48 dp, sous le texte, ou au-dessus (« haut »). */
export const mention = (style, { sens = '', texte = MENTION } = {}) => `<a class="mention ${sens}" style="${style}"><span>${texte}</span></a>`;

/** Les boutons posés sur une carte : partout le même dessin et le même nom. `nord` et `marche` : l'orientation choisie. `pliable` : la colonne se couche quand un panneau agrandi prend sa place. */
const BOUTONS = {
  tout: ['fit_screen', "Voir tout l'itinéraire"], fond: ['layers', 'Changer de fond de carte'],
  nord: ['explore', 'Nord en haut'], marche: ['navigation', 'Carte orientée dans le sens de la marche'],
  centre: ['my_location', 'Recentrer sur ma position'], annuler: ['undo', 'Annuler le dernier geste'], retablir: ['redo', 'Rétablir'],
};
export const boutonsCarte = (noms, style, { t = 24, zone = 48, ligne = false, pliable = false } = {}) => `<div class="pose ${ligne ? '' : 'colonne'} ${pliable ? 'pliable' : ''}" style="${style}">${noms.map((k) => bi(...BOUTONS[k], t, zone)).join('')}</div>`;

/** Points numérotés d'un itinéraire. */
export function numero(p, texte, { choisi = false } = {}) {
  const r = choisi ? 20 : 15.5; const c = r + 5;
  return `<svg role="img" aria-label="Point ${texte}" width="${2 * c}" height="${2 * c}" viewBox="${-c} ${-c} ${2 * c} ${2 * c}" class="abs" style="left:${p[0] - c}px;top:${p[1] - c}px"><circle r="${r}" fill="var(--bleu)" stroke="var(--repere-bord)" stroke-width="${choisi ? 5 : 3.5}"/><text y="${choisi ? 7.4 : 6.2}" text-anchor="middle" style="font:800 ${choisi ? 21 : 17}px Archivo" fill="var(--sur-bleu)">${texte}</text></svg>`;
}
/** Un rond sur une carte : le départ, vide ; l'arrivée ou l'endroit lu sur le profil, plein. */
export const rond = (p, plein) => `<svg aria-hidden="true" class="abs" style="left:${p[0] - 14}px;top:${p[1] - 14}px" width="28" height="28" viewBox="-14 -14 28 28"><circle r="9" fill="var(${plein ? '--repere-plein' : '--repere-bord'})" stroke="var(--repere)" stroke-width="4"/></svg>`;
/** Ma position : un point, puis une flèche quand le sens de la marche est connu. Les mêmes couleurs en clair et en sombre. */
export function position(p, { sens, incline = false, precision = 32, t = 1 } = {}) {
  const c = Math.max(precision, 34 * t) + 4;
  const dessin = sens === undefined
    ? `<circle r="${14 * t}" fill="var(--repere)" stroke="var(--repere-bord)" stroke-width="2"/><circle r="${8 * t}" fill="var(--repere-plein)"/>`
    : `<g transform="rotate(${sens}) scale(${t})"><path d="M0-25L19 20Q20 24 16 22L0 14L-16 22Q-20 24-19 20Z" fill="var(--repere)" stroke="var(--repere-bord)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/></g>`;
  return `<svg role="img" aria-label="Ta position" width="${2 * c}" height="${2 * c}" viewBox="${-c} ${-c} ${2 * c} ${2 * c}" class="abs" style="left:${p[0] - c}px;top:${p[1] - c}px${incline ? ';transform:perspective(420px) rotateX(38deg)' : ''}">${precision ? `<circle r="${precision}" fill="var(--precision)"/>` : ''}${dessin}</svg>`;
}
/** Boussole dessinée par l'appli : la pointe nord est rouge. */
export const boussole = (angle, t = 48) => `<svg role="img" aria-label="Boussole : remettre le nord en haut" width="${t}" height="${t}" viewBox="-24 -24 48 48"><g transform="rotate(${angle})"><path d="M0-17L6 0H-6Z" fill="var(--nord)"/><path d="M0 17L6 0H-6Z" fill="var(--sud)" stroke="var(--sud-trait, none)" stroke-width="1.6" stroke-linejoin="round"/></g></svg>`;

/** L'état se lit à la couleur et à la forme : rond plein, anneau, croix (en plein soleil, tout est noir). */
const GPS = {
  bon: ['var(--gps-bon)', '<circle r="5" fill="currentColor"/>'],
  moyen: ['var(--ambre-texte)', '<circle r="4" fill="none" stroke="currentColor" stroke-width="3"/>'],
  mauvais: ['var(--rouge)', '<path d="M-4-4L4 4M4-4L-4 4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
};
export const pastilleGps = (texte, etat = 'bon', style = '', h = 48) => `<button class="pose" style="${style};height:${h}px;padding:0 14px;gap:8px;font:700 15px/20px Archivo"><svg aria-hidden="true" width="12" height="12" viewBox="-6 -6 12 12" style="color:${GPS[etat][0]}">${GPS[etat][1]}</svg>${texte}</button>`;
export const vent = (degres, t = 17) => ic('navigation-plein', t, `transform:rotate(${degres}deg)`);
export const pastilleMeteo = (style = '', h = 48) => `<button class="pose" aria-label="Météo : 12 degrés, vent de nord-ouest, 14 kilomètres à l'heure" style="${style};height:${h}px;padding:0 14px;gap:8px;font:700 15px/20px Archivo">${ic('partly_cloudy_day')}12°${vent(135)}14 km/h</button>`;
/** Les deux pastilles en haut d'une carte, côte à côte ; la météo passe dessous quand la place manque. */
export const pastilles = (style, { gps = 'GPS ±8 m', etat = 'bon', h = 48 } = {}) => `<div class="pastilles" style="${style}">${pastilleGps(gps, etat, '', h)}${pastilleMeteo('', h)}</div>`;

/** Le bas d'une carte : le vrai profil, souligné par la route (docs/STYLE.md, « La signature »). */
export function bordProfil(t, { l = 390, h = 84, couleur = 'var(--rose)', fond = 'var(--bloc)', trait = 3.4, style = 'left:0;bottom:-1px', ...o } = {}) {
  const p = profil(t, l, h, o);
  return `<svg aria-hidden="true" class="abs" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}" style="${style}"><path d="${p.surface}" fill="${fond}"/><path d="${p.ligne}" fill="none" stroke="${couleur}" stroke-width="${trait}" stroke-linejoin="round"/></svg>`;
}
/** Le profil d'un itinéraire qu'on suit : fait en rose, à suivre en bleu, et le point où on en est. */
export function profilSuivi(t, fait, { l = 390, h = 56, fond = 'var(--selle)', couleur = 'var(--selle-route)', trait = 4, style = '' } = {}) {
  const a = profil(t, l, h, { bas: 6, haut: 9, plein: true }); const x = a.x(fait);
  const coupe = (de, vers) => { const m = a.pts.filter((p) => p[0] > de && p[0] < vers).map((p) => p.join(' ')); return `M${[`${de} ${interpoleY(a.pts, de)}`, ...m, `${vers} ${interpoleY(a.pts, vers)}`].join('L')}`; };
  const yx = interpoleY(a.pts, x);
  return `<svg aria-hidden="true" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}" class="abs" style="overflow:visible;${style}"><path d="${a.surface}" fill="${fond}"/><path d="${coupe(x, l)}" fill="none" stroke="var(--bleu)" stroke-width="${trait}" stroke-linejoin="round"/><path d="${coupe(0, x)}" fill="none" stroke="${couleur}" stroke-width="${trait}" stroke-linejoin="round"/><circle cx="${Math.max(10, Math.min(l - 10, x))}" cy="${yx}" r="6.5" fill="var(--repere-bord)" stroke="var(--repere)" stroke-width="3.5"/></svg>`;
}
export function interpoleY(pts, x) {
  let i = pts.findIndex((p) => p[0] >= x); if (i < 1) i = 1; const [a, b] = [pts[i - 1], pts[i]];
  return Math.round((a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1)) * 10) / 10;
}

export const inter = (oui, nom = '') => `<span class="inter ${oui ? 'oui' : ''}" role="switch" aria-checked="${oui}" aria-label="${nom}"></span>`;
export const choix = (liste, actif, style = '') => `<div class="choix" role="radiogroup" style="${style}">${liste.map((x) => `<button role="radio" aria-checked="${x === actif}" class="${x === actif ? 'oui' : ''}">${x}</button>`).join('')}</div>`;

/** Le point du haut : plein quand la sortie s'enregistre, creux quand elle ne s'enregistre pas. */
const POINTS = {
  plein: '<span aria-hidden="true" style="width:12px;height:12px;border-radius:50%;background:currentColor"></span>',
  creux: '<span aria-hidden="true" style="width:14px;height:14px;border-radius:50%;border:3px solid currentColor"></span>',
  pause: ic('pause-plein', 22, 'margin-left:-4px'),
};
const VERS = { carte: bi('map', 'Voir la carte', 30, 60), chiffres: bi('speed', 'Voir les chiffres', 30, 60), rien: '<span style="width:14px"></span>' };
/** Haut des écrans « en selle » : l'état, l'heure, et l'icône qui passe des chiffres à la carte. */
export function hautSelle({ etat = 'En selle', heure = '10:06', vers = 'carte', point = 'plein', style = '' } = {}) {
  return `<div class="haut-selle" style="${style}"><span style="display:flex;align-items:center;gap:9px">${POINTS[point]}${etat}</span><span class="tnum" style="display:flex;align-items:center;gap:6px">${heure}${VERS[vers]}</span></div>`;
}
/** Sous les cases, une seule ligne : la météo du moment ou, quand le GPS se perd, l'alerte qui prend sa place. */
export const sousCases = ({ alerte = '', style = '' } = {}) => (alerte
  ? `<div class="sous-cases alerte" style="${style}">${ic('warning-plein', 28)}${alerte}</div>`
  : `<div class="sous-cases" style="${style}">${ic('partly_cloudy_day', 28)}12°, vent de face${vent(135, 18)}</div>`);
export const SANS_GPS = "Recherche GPS : rien ne s'enregistre";
export function commandes({ reprendre = false, bas = 34, h = 92 } = {}) {
  const premier = reprendre ? `<button class="reprendre">${ic('play_arrow-plein', 36)}Reprendre</button>` : `<button class="pause">${ic('pause-plein', 34)}Pause</button>`;
  return `<div class="commandes" style="bottom:${bas}px">${premier.replace('>', ` style="height:${h}px">`)}<button class="terminer" style="height:${h}px">Terminer<span>appui long</span></button></div>`;
}
