// Mes sorties, sans la communauté : accueil, détail, moi, liste par mois, statistiques, segments.
import { ic, bi, fleche, tete, page, barreRetour, lien, vignetteTrace, carte, reperes, mention, rond, bordProfil, interpoleY } from '../outils/pieces.mjs';
import { trace, profil, altitudeA, vignette, vitesses, coupee } from '../outils/traces.mjs';
import { BOUCLE, CORNICHE, virgule } from '../outils/exemples.mjs';
import { COTE } from '../cartes.mjs';

const petite = BOUCLE.t; const grande = CORNICHE.t; const braus = trace('col-de-braus');
const carre = (icone, t = 38) => `<span style="flex:none;width:${t}px;height:${t}px;background:var(--vif);color:var(--sur-vif);display:flex;align-items:center;justify-content:center">${ic(icone, t > 32 ? 24 : 20)}</span>`;
export const record = (icone, titre, dessous, valeur) => `<div class="ligne" style="min-height:64px;padding:0 16px;gap:12px">${carre(icone)}<span class="corps"><span class="nom" style="display:block">${titre}</span><span class="legende" style="display:block">${dessous}</span></span><span class="titre2 tnum">${valeur}</span></div>`;

/** Barres : une par jour, semaine ou mois. `actif` : la période en cours, en vert vif. */
export function barres(valeurs, noms, { h = 82, actif = -1, chiffres = false, gap = 8, max = Math.max(...valeurs) } = {}) {
  const nom = (i) => (i === actif && chiffres ? 'color:var(--sur-vif);background:var(--vif)' : `color:var(${i === actif ? '--texte' : '--texte2'})`);
  return `<div style="display:grid;grid-auto-flow:column;grid-template:auto auto/repeat(${valeurs.length},minmax(0,1fr));gap:7px ${gap}px">${valeurs.map((v, i) => `<div style="min-height:${h + (chiffres ? 20 : 0)}px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end">
    ${chiffres && v ? `<div class="tnum" style="font:700 13px/18px Archivo">${virgule(v)}</div>` : ''}<div style="width:100%;height:${v ? Math.max(4, Math.round((v / max) * h)) : 4}px;background:var(${i === actif ? '--vif' : v ? '--fonce' : '--filet'})"></div></div>
    <div style="justify-self:${!i && noms[i].length > 2 ? 'start' : 'center'};min-height:20px;min-width:${chiffres ? 26 : 0}px;font:${i === actif ? 700 : 500} 13px/20px Archivo;text-align:center;white-space:nowrap;${nom(i)}">${noms[i]}</div>`).join('')}</div>`;
}

export const semaine = `<section style="padding:6px 16px 20px;background:var(--bloc)">
  <div style="display:flex;align-items:flex-end;justify-content:space-between"><div><h2 style="font:600 15px/20px Archivo" class="second">Cette semaine</h2><div class="chiffre-ecran">38,9<span class="unite"> km</span></div></div>
    <div class="tnum" style="padding-bottom:7px;text-align:right;font:600 15px/22px Archivo">2 sorties<br>1 h 57<br>778 m</div></div>
  <div style="margin-top:4px">${barres([0, 12.7, 26.2, 0, 0, 0, 0], ['L', 'M', 'M', 'J', 'V', 'S', 'D'], { actif: 3, chiffres: true })}</div>
  <p style="margin-top:14px;font:500 15px/21px Archivo" class="second">12 km de plus que la semaine précédente.</p></section>`;
export function sortie(T, { nom, quand, km, montee, duree, fond, t, meilleur, choisie = false, l = 390 }) {
  return `<article class="bloc suit" style="${choisie ? 'box-shadow:inset 5px 0 0 var(--fonce)' : ''}">
    <div style="padding:16px 4px 0 16px;display:flex;align-items:flex-start"><div style="flex:1"><h2 class="titre2">${nom}</h2><div class="legende" style="margin-top:1px">${quand}</div></div>${bi('more_horiz', "Plus d'actions", 24, 48, 'margin-top:-6px')}</div>
    <div class="cote-a-cote" style="padding:8px 16px 12px;display:flex;align-items:flex-end;justify-content:space-between"><div class="chiffre-carte">${km}<span class="unite"> km</span></div>
      <div style="display:flex;gap:22px"><div><div class="libelle">Montée</div><div class="chiffre">${montee} m</div></div><div><div class="libelle">Durée</div><div class="chiffre">${duree}</div></div></div></div>
    <div style="position:relative;height:300px">${carte(T, fond, { alt: `Carte de la sortie ${nom}` })}${mention('left:10px;top:8px')}${bordProfil(t, { l })}</div>
    ${meilleur ? `<div style="padding:6px 16px 16px;display:flex;align-items:center;gap:10px" class="semi">${carre('timer-plein', 30)}${meilleur}</div>` : '<div style="height:14px"></div>'}</article>`;
}
export const MATIN = { nom: CORNICHE.nom, quand: 'Hier à 9:12', km: CORNICHE.km, montee: CORNICHE.montee, duree: CORNICHE.enSelle, fond: 'accueil-1', t: grande, meilleur: 'Ton meilleur temps sur 20 km : 42:14' };
export const MARDI = { nom: BOUCLE.nom, quand: 'Mardi à 17:05', km: BOUCLE.km, montee: BOUCLE.montee, duree: '45:13', fond: 'accueil-2', t: petite };
function accueil(T) {
  return page(`<div class="barre"><div style="display:flex;align-items:center;gap:12px"><img src="/logo-288.webp" alt="VeloGo" width="42" height="42"><h1 class="titre">Accueil</h1></div></div>${semaine}${sortie(T, MATIN)}${sortie(T, MARDI)}`, 'Accueil');
}

/** Les vitesses de la sortie : celles d'un cycliste selon la pente, recalées sur les moyennes « Tous les 5 km ». */
const TRANCHES = [['0 à 5', 12.5, 255], ['5 à 10', 24.1, 64], ['10 à 15', 41.1, 0], ['15 à 20', 23.8, 66], ['20 à 25', 25.6, 43], ['25 à 26,2', 17.8, 34]];
const VITESSES = vitesses(grande, TRANCHES.map((x) => x[1]), 49);
const CURSEUR = 6200;
/** Les kilomètres sous un graphique, chacun à sa place. `x` : l'abscisse d'une distance. */
export const echelle = (kms, x, l, marge = 16) => `<div class="libelle tnum echelle" style="position:relative;width:${l}px;height:22px">${kms.map((k) => `<span class="abs" style="top:5px;${k ? `left:${Math.round(x(k))}px;transform:translateX(-50%)` : `left:${marge}px`}">${k || '0 km'}</span>`).join('')}</div>`;
function graphiques(l = 390) {
  const p = profil(grande, l, 150, { plein: true, bas: 18, haut: 10 }); const x = Math.round(p.x(CURSEUR) * 10) / 10;
  const vmax = 50; const h = 112; const yv = (v) => Math.round((h - 4 - (v / vmax) * (h - 14)) * 10) / 10;
  const pts = Array.from({ length: Math.round(l / 2) + 1 }, (_, i) => [i * 2, yv(VITESSES[Math.round((i * 2 / l) * (VITESSES.length - 1))])]);
  const ici = Math.round(VITESSES[Math.round((CURSEUR / grande.total) * (VITESSES.length - 1))]);
  const bulle = (texte) => `<div style="padding-left:${x - 1.5}px"><span style="display:inline-block;padding:0 10px;background:var(--fonce);color:var(--sur-fonce);font:700 15px/30px Archivo">${texte}</span></div>`;
  return `<section class="bloc suit">${tete('Profil', 'Altitude recalée sur le relief IGN')}
    ${bulle(`${CORNICHE.haut} m au km ${virgule(CURSEUR / 1000)}`)}<svg role="img" aria-label="Profil d'altitude, de ${CORNICHE.bas} à ${CORNICHE.haut} mètres" width="${l}" height="150" viewBox="0 0 ${l} 150"><path d="${p.surface}" fill="var(--vif)"/><path d="${p.ligne}" fill="none" stroke="var(--rose)" stroke-width="4" stroke-linejoin="round"/><path d="M${x} 0V150" stroke="var(--fonce)" stroke-width="3"/></svg>
    <div style="padding:12px 16px 0;display:flex;justify-content:space-between" class="semi tnum"><span>${CORNICHE.montee} m de descente</span><span>de ${CORNICHE.bas} à ${CORNICHE.haut} m</span></div>
    ${tete('Vitesse')}${bulle(`${ici} km/h`)}<svg role="img" aria-label="Vitesse, jusqu'à 49 kilomètres à l'heure" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}">
      ${[25, 50].map((v) => `<path d="M0 ${yv(v)}H${l}" stroke="var(--filet)"/>`).join('')}
      <path d="M${pts.map((q) => q.join(' ')).join('L')}" fill="none" stroke="var(--fonce)" stroke-width="3" stroke-linejoin="round"/><path d="M${x} 0V${h}" stroke="var(--fonce)" stroke-width="3"/><path d="M0 ${h - 0.5}H${l}" stroke="var(--filet)"/>
      ${[25, 50].map((v) => `<text x="16" y="${yv(v) + 5}" fill="var(--texte2)" stroke="var(--bloc)" stroke-width="5" paint-order="stroke" style="font:500 13px Archivo">${v}</text>`).join('')}</svg>
    ${echelle([0, 5, 10, 15, 20, 25], (k) => p.x(k * 1000), l)}
    ${tete('Tous les 5 km', 'km/h et montée')}<div style="padding:0 16px 20px;display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;column-gap:10px;align-items:center">${TRANCHES.map(([n, v, m]) => `<span style="font:500 15px/20px Archivo" class="second">${n}</span><span class="tnum" style="min-height:26px;margin:6px 0;width:${Math.round((v / 42) * 100)}%;min-width:max-content;padding:0 7px;display:flex;align-items:center;justify-content:flex-end;background:var(--fonce);color:var(--sur-fonce);font:700 14px/18px Archivo">${virgule(v)}</span><span class="semi tnum droite">${m} m</span>`).join('')}</div></section>`;
}
const donnee = (l, v, u = '') => `<div><div style="font:500 14px/18px Archivo" class="second">${l}</div><div class="chiffre-detail">${v}<span class="unite">${u ? ` ${u}` : ''}</span></div></div>`;
export const donneesCorniche = `${donnee('Montée', CORNICHE.montee, 'm')}${donnee('En selle', CORNICHE.enSelle)}${donnee('Avec arrêts', CORNICHE.avecArrets)}${donnee('Moyenne', CORNICHE.moyenne, 'km/h')}${donnee('Max', CORNICHE.max, 'km/h')}${donnee('Point haut', CORNICHE.haut, 'm')}`;
const retourSur = `<div class="pose" style="left:12px;top:44px">${bi('arrow_back', 'Retour')}</div>`;
function detail(T) {
  const r = reperes('detail').reperes;
  return page(`<div style="position:relative;height:400px">${carte(T, 'detail', { alt: 'Carte de la boucle par Èze, La Turbie et Roquebrune-Cap-Martin' })}${rond(r.depart)}${rond(r.curseur, true)}${mention('left:14px;top:100px')}${retourSur}<div class="pose" style="right:12px;top:44px">${bi('ios_share', 'Partager la trace GPX')}${bi('more_horiz', "Plus d'actions")}</div>${bordProfil(grande, { h: 92 })}</div>
    <section style="background:var(--bloc)"><h1 class="titre-sortie" style="padding:12px 16px 0">${CORNICHE.nom}</h1><p class="legende" style="padding:2px 16px 0">${CORNICHE.quand}</p>
      <div style="padding:6px 16px 0;font:800 82px/84px Archivo;font-stretch:112.5%;letter-spacing:-.045em">${CORNICHE.km}<span class="unite" style="font:700 24px/30px Archivo;letter-spacing:0"> km</span></div>
      <div class="donnees" style="padding:14px 16px 20px;display:grid;grid-template-columns:1.15fr 1fr 1fr;row-gap:14px">${donneesCorniche}</div></section>
    ${graphiques()}
    <section class="bloc suit" style="padding-bottom:10px">${tete('Records et segments')}${record('timer-plein', 'Ton meilleur temps sur 20 km', 'Tu gagnes 1:38', '42:14')}${record('landscape', 'Côte de 5,8 km', '2e temps sur 7 passages', '27:47')}${record('landscape', 'Descente vers Roquebrune', 'Premier passage', '3:08')}</section>`, 'Accueil');
}

/** Le paysage de « Moi » : les profils de mes sorties, et la route rose sur la plus longue. */
function montagnes(l = 390, h = 214) {
  const couche = (t, couleur, haut, base, o = {}) => { const p = profil(t, l, h, { plein: true, bas: h - base, haut, ...o }); return [`<path d="${p.surface}" fill="var(${couleur})"/>`, p.ligne]; };
  const [a] = couche(trace('col-de-la-madone'), '--mont1', 74, 176); const [b] = couche(trace('peillon'), '--mont2', 98, 186); const [c] = couche(trace('mont-agel'), '--mont3', 112, 200); const [d, route] = couche(braus, '--mont4', 104, 206);
  return `<svg aria-hidden="true" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}"><path d="M0 0H${l}V${h}H0Z" fill="var(--ciel)"/>${a}${b}${c}${d}<path d="${route}" fill="none" stroke="var(--route-mont)" stroke-width="4" stroke-linejoin="round"/></svg>`;
}
/** Le même paysage sans route : il n'y a pas encore de sortie. Des collines douces, rien d'inventé. */
export function montagnesVides(l = 390, h = 214) {
  const colline = (couleur, y, a, d) => `<path d="M${Array.from({ length: 41 }, (_, i) => { const x = (i * l) / 40; return `${x.toFixed(1)} ${(y - a * Math.sin((x / l) * Math.PI * 2 + d) - a).toFixed(1)}`; }).join('L')}L${l} ${h}L0 ${h}Z" fill="var(${couleur})"/>`;
  return `<svg aria-hidden="true" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}"><path d="M0 0H${l}V${h}H0Z" fill="var(--ciel)"/>${colline('--mont1', 158, 16, 1)}${colline('--mont2', 178, 14, 3.4)}${colline('--mont4', 206, 12, 5)}</svg>`;
}
export const MOIS = [93, 111, 166, 213, 245, 268, 233, 187, 222, 178, 125, 107]; const LETTRES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const annee = `<section class="bloc suit"><div style="padding:18px 16px 16px"><h2 style="font:600 15px/20px Archivo" class="second">En 2026</h2><div class="chiffre-ecran" style="letter-spacing:-.035em">2 148<span class="unite" style="letter-spacing:0"> km</span></div>
  <div style="margin:14px 0 16px">${barres(MOIS, LETTRES, { h: 92, gap: 6, actif: 11 })}</div>
  <div class="donnees" style="display:grid;grid-template-columns:1fr 1.2fr 1fr">${[['86', 'sorties'], ['31 240 m', 'de montée'], ['101 h', 'en selle']].map(([v, l]) => `<div><div class="tnum" style="font:800 23px/28px Archivo">${v}</div><div class="legende">${l}</div></div>`).join('')}</div></div></section>`;
const temps = (d, t, v, q) => `<div class="rang" style="padding:0 16px;min-height:54px;grid-template-columns:${v ? '62px 1fr 78px 72px' : '1fr auto 74px'};column-gap:${v ? 8 : 14}px;border-top:1px solid var(--filet)"><span style="font:600 16px/21px Archivo">${d} km</span><span class="tnum" style="font:800 20px/25px Archivo;${v ? 'text-align:right' : ''}">${t}</span>${v ? `<span class="semi tnum droite">${v} km/h</span>` : ''}<span class="legende tnum droite">${q}</span></div>`;
const meilleurs3 = `<section class="bloc suit">${tete('Meilleurs temps')}${temps(10, '15:09', '', '23 déc.')}${temps(20, '42:14', '', '23 déc.')}${temps(50, '1:58:20', '', '14 juin')}</section>`;
function moi() {
  const iti = (nom, t, d) => `<a class="ligne" style="min-height:84px;padding-right:8px">${vignetteTrace(t)}<span class="corps"><span class="nom" style="display:block">${nom}</span><span class="legende" style="display:block;margin-top:2px">${d}</span></span>${fleche}</a>`;
  return page(`<div style="position:relative;height:214px">${montagnes()}<h1 class="titre abs" style="left:16px;top:47px;color:var(--sur-ciel)">Moi</h1><div class="abs" style="right:6px;top:40px;color:var(--sur-ciel)">${bi('settings', 'Réglages')}</div></div>
    <section class="bloc"><a class="ligne" style="min-height:70px;padding-right:8px"><span class="corps"><span class="nom" style="display:block">Ta plus longue sortie</span><span class="legende">Col de Braus, 14 juin</span></span><span class="chiffre-detail">108<span class="unite"> km</span></span>${fleche}</a></section>
    ${annee}<section class="bloc filets" style="border-top:1px solid var(--filet)">${lien('Statistiques et records', '', { icone: 'bar_chart' })}${lien('Mes sorties', '214', { icone: 'history' })}${lien('Mes segments', '5', { icone: 'landscape' })}</section>
    ${meilleurs3}<section class="bloc suit" style="padding-bottom:6px">${tete('Mes itinéraires')}${iti(BOUCLE.nom, 'petite-boucle', `${BOUCLE.km} km · ${BOUCLE.montee} m`)}${iti('La Grande Corniche', 'grande-corniche', `${CORNICHE.km} km · ${CORNICHE.montee} m`)}</section>`, 'Moi');
}

export const DECEMBRE = [
  [CORNICHE.nom, 'mer. 23, 9:12', CORNICHE.km, CORNICHE.montee, grande], [BOUCLE.nom, 'mar. 22, 17:05', BOUCLE.km, BOUCLE.montee, petite], ['Sortie de midi', 'dim. 20, 12:08', '9,1', 8, trace('promenade-nice')],
  ['Sortie du soir', 'mer. 16, 18:32', '17,8', 402, coupee(trace('villefranche'), 17800)], ["Sortie de l'après-midi", 'dim. 13, 14:20', '28,0', 788, trace('mont-agel')], ['Sortie de nuit', 'ven. 4, 22:15', '13,2', 265, coupee(trace('col-de-la-madone'), 13200)],
];
const NOVEMBRE = [['Col de la Madone', 'dim. 29, 9:40', '49,2', '1 318', trace('col-de-la-madone')], ['Peillon, le village perché', 'dim. 15, 10:02', '32,2', 734, trace('peillon')], ['Villefranche et le Cap-Ferrat', 'mer. 11, 14:31', '30,6', 727, trace('villefranche')], ['Sortie du matin', 'sam. 7, 8:20', '13,0', 312, coupee(grande, 13000)]];
const miniTrace = (t, c = 56) => `<svg aria-hidden="true" width="${c}" height="${c}" viewBox="0 0 64 64" style="background:var(--doux)"><path d="${vignette(t)}" fill="none" stroke="var(--rose)" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
export const ligneSortie = ([nom, quand, km, m, t]) => `<a class="ligne" style="min-height:76px">${miniTrace(t)}<span class="corps"><span class="nom" style="display:block">${nom}</span><span class="legende tnum">${quand}</span></span><span class="droite" style="white-space:nowrap"><span class="chiffre" style="display:block">${km} km</span><span class="legende tnum">${m} m</span></span></a>`;
const mois = (titre, resume, liste, suit = true) => `<section class="bloc ${suit ? 'suit' : ''} filets"><div style="padding:16px 16px 10px;display:flex;align-items:baseline;justify-content:space-between"><h2 class="titre2">${titre}</h2><span class="semi tnum second">${resume}</span></div>${liste.map(ligneSortie).join('')}</section>`;
const parMois = () => page(`${barreRetour('Mes sorties')}${mois('Décembre', '6 sorties · 107 km', DECEMBRE, false)}${mois('Novembre', '4 sorties · 125 km', NOVEMBRE)}`, 'Moi');

function statistiques() {
  const semaines = [44, 36, 57, 41, 13, 62.8, 0, 49.2, 13.2, 28, 26.9, 38.9]; const noms = ['5 oct.', '', '', '', '2 nov.', '', '', '', '30 nov.', '', '', ''];
  const chiffres = [['Sorties', '2', ''], ['En selle', '1 h 57', ''], ['Montée', '778', 'm'], ['Moyenne', '19,9', 'km/h'], ['Plus longue', '26,2', 'km']];
  const records = [['Plus longue sortie', '108', 'km', '14 juin'], ['Plus gros dénivelé', '2 338', 'm', '14 juin'], ['Plus longtemps en selle', '5:08:40', '', '14 juin'], ['Meilleure moyenne', '26,8', 'km/h', '19 sept.'], ['Vitesse la plus haute', '61,3', 'km/h', '29 nov.'], ['Point le plus haut', '1 057', 'm', '29 nov.']];
  return page(`${barreRetour('Statistiques')}<section class="bloc" style="padding:6px 16px 20px"><div class="choix" role="radiogroup">${['Semaine', 'Mois', 'Année', 'Tout'].map((x, i) => `<button role="radio" aria-checked="${!i}" class="${i ? '' : 'oui'}">${x}</button>`).join('')}</div>
      <h2 style="margin-top:18px;font:600 15px/20px Archivo" class="second">Du 21 au 27 décembre</h2><div class="chiffre-ecran">38,9<span class="unite"> km</span></div><p style="font:500 15px/21px Archivo" class="second">12 km de plus que la semaine précédente.</p>
      <div style="margin-top:16px">${barres(semaines, noms, { h: 92, gap: 6, actif: 11 })}</div>
      <div class="donnees" style="margin-top:16px;padding-top:16px;border-top:1px solid var(--filet);display:grid;grid-template-columns:1.1fr 1fr 1fr;row-gap:14px">${chiffres.map(([l, v, u]) => donnee(l, v, u)).join('')}</div></section>
    <section class="bloc suit" style="padding-bottom:4px">${tete('Records')}<div class="filets" style="border-top:1px solid var(--filet)">${records.map(([l, v, u, q]) => `<div class="ligne" style="min-height:72px;padding-right:16px"><span class="corps"><span class="legende" style="display:block">${l}</span><span class="chiffre-detail">${v}<span class="unite">${u ? ` ${u}` : ''}</span></span></span><span class="droite"><span class="legende tnum" style="display:block;margin-bottom:-8px">${q}</span><button class="lien" style="height:48px;margin-bottom:-12px">Voir la sortie</button></span></div>`).join('')}</div></section>
    <section class="bloc suit">${tete('Meilleurs temps', 'arrêts compris')}${[[5, '6:58', '43,1', '23 déc.'], [10, '15:09', '39,6', '23 déc.'], [20, '42:14', '28,4', '23 déc.'], [30, '1:08:40', '26,2', '19 sept.'], [50, '1:58:20', '25,4', '14 juin'], [80, '3:41:20', '21,7', '14 juin'], [100, '4:49:30', '20,7', '14 juin']].map((x) => temps(...x)).join('')}</section>`, 'Moi');
}

const MONTEE_COTE = 293; const cote = { de: COTE.de, a: COTE.a, t: grande }; const deA = [CORNICHE.haut - MONTEE_COTE, CORNICHE.haut];
export const SEGMENTS = [
  ['Côte de 5,8 km', cote, `5,8 km · ${MONTEE_COTE} m · 5,0 %`, '27:05', '7 passages'], ['Segment de 1,8 km', { de: 3600, a: 5400, t: trace('promenade-nice') }, '1,8 km · plat', '3:52', '12 passages'],
  ['Côte de 3,5 km', { de: 4650, a: 8150, t: trace('col-de-la-madone') }, '3,5 km · 272 m · 7,8 %', '21:48', '3 passages'], ['Descente de 850 m', { de: 8250, a: 9100, t: petite }, '850 m · 76 m · −8,9 %', '1:18', '5 passages'],
  ['Descente vers Roquebrune', { de: 12600, a: 14700, t: grande }, '2,1 km · 112 m · −5,3 %', '3:08', '1 passage'],
];
const miniProfil = ({ t, de, a }, l = 64) => { const p = profil(t, l, 48, { de, a, bas: 6, haut: 8, plein: Math.abs(altitudeA(t, a) - altitudeA(t, de)) > 30 }); return `<svg aria-hidden="true" width="${l}" height="48" viewBox="0 0 ${l} 48" style="background:var(--doux)"><path d="${p.surface}" fill="var(--vignette)"/><path d="${p.ligne}" fill="none" stroke="var(--rose)" stroke-width="3" stroke-linejoin="round"/></svg>`; };
export const ligneSegment = ([nom, s, c, r, n]) => `<a class="ligne" style="min-height:84px">${miniProfil(s)}<span class="corps"><span class="nom" style="display:block">${nom}</span><span class="legende tnum">${c}</span></span><span class="droite" style="white-space:nowrap"><span class="chiffre" style="display:block">${r}</span><span class="legende tnum">${n}</span></span></a>`;
const mesSegments = () => page(`${barreRetour('Mes segments')}<section class="bloc filets">${SEGMENTS.map(ligneSegment).join('')}</section><p class="legende" style="padding:14px 16px">Pour en créer un, ouvre une sortie, puis « Créer un segment… » dans son menu.</p>`, 'Moi');
function segment(T) {
  const r = reperes('segment').reperes; const p = profil(grande, 390, 104, { ...cote, plein: true, bas: 12, haut: 12 });
  const passages = [['27:05', '12,8', '6 juin 2026'], ['27:47', '12,5', 'hier'], ['28:20', '12,3', '20 sept. 2026'], ['28:52', '12,1', '17 mai 2026'], ['29:31', '11,8', '8 août 2026'], ['30:46', '11,3', '12 avril 2026'], ['33:10', '10,5', '7 mars 2026']];
  return page(`<div style="position:relative;height:324px;overflow:hidden">${carte(T, 'segment')}${rond(r.debut)}${rond(r.fin, true)}${mention('left:14px;top:100px')}${retourSur}<div class="pose" style="right:12px;top:44px">${bi('more_horiz', "Plus d'actions")}</div>${bordProfil(grande, { ...cote, h: 92 })}</div>
    <section style="background:var(--bloc)"><h1 class="titre-sortie" style="padding:8px 16px 0">Côte de 5,8 km</h1><p class="legende tnum" style="padding:2px 16px 0">${MONTEE_COTE} m de montée · 5,0 % de moyenne</p>
      <div class="cote-a-cote" style="padding:14px 16px 20px;display:flex;align-items:flex-end;justify-content:space-between;gap:4px 16px"><div><div style="font:500 14px/18px Archivo" class="second">Ton record</div><div class="chiffre-ecran tnum">27:05</div></div>
        <div style="padding-bottom:6px;text-align:right"><div style="font:500 14px/18px Archivo" class="second">Dernier passage</div><div class="chiffre-detail">27:47</div><div class="legende">0:42 de plus</div></div></div></section>
    <section class="bloc suit">${tete('Profil', `de ${deA[0]} à ${deA[1]} m`)}<svg role="img" aria-label="Profil du segment, de ${deA[0]} à ${deA[1]} mètres" width="390" height="104" viewBox="0 0 390 104"><path d="${p.surface}" fill="var(--vif)"/><path d="${p.ligne}" fill="none" stroke="var(--rose)" stroke-width="4" stroke-linejoin="round"/></svg></section>
    <section class="bloc suit" style="padding-bottom:4px">${tete('7 passages', 'du plus rapide au plus lent')}<div class="filets" style="border-top:1px solid var(--filet)">${passages.map(([t, v, q], i) => `<a class="rang" style="height:52px;padding:0 8px 0 16px;grid-template-columns:30px 74px 86px 1fr 24px"><span class="gras tnum ${i ? 'second' : ''}">${i + 1}</span><span class="tnum" style="font:800 19px/24px Archivo">${t}</span><span class="semi tnum second">${v} km/h</span><span class="legende droite" style="padding-right:6px">${q}</span>${fleche}</a>`).join('')}</div></section>`, 'Moi');
}
function creerSegment(T) {
  const l = 358; const h = 150; const p = profil(grande, l, h, { plein: true, bas: 14, haut: 16 }); const [x0, x1] = [p.x(COTE.de), p.x(COTE.a)].map((x) => Math.round(x)); const r = reperes('creer-segment').reperes;
  const dans = [[x0, interpoleY(p.pts, x0)], ...p.pts.filter((q) => q[0] > x0 && q[0] < x1), [x1, interpoleY(p.pts, x1)]].map((q) => q.join(' ')).join('L');
  const poigneeP = (x) => `<path d="M${x} 4V${h}" stroke="var(--fonce)" stroke-width="3"/><rect x="${x - 11}" y="${h - 62}" width="22" height="36" rx="4" fill="var(--fonce)"/><path d="M${x - 3.5} ${h - 51}V${h - 37}M${x + 3.5} ${h - 51}V${h - 37}" stroke="var(--sur-fonce)" stroke-width="2.4" stroke-linecap="round"/>`;
  const borne = (nom, km) => `<div style="display:flex;align-items:center;justify-content:space-between;border:1.5px solid var(--filet);border-radius:8px">${bi('remove', `${nom} : reculer`, 24, 48)}<span style="text-align:center"><span class="libelle" style="display:block">${nom}</span><span class="gras tnum">km ${km}</span></span>${bi('add', `${nom} : avancer`, 24, 48)}</div>`;
  return page(`<div style="position:relative;height:276px;overflow:hidden">${carte(T, 'creer-segment')}${rond(r.debut)}${rond(r.fin, true)}<div class="pose" style="left:12px;top:44px">${bi('close', 'Fermer sans créer')}</div>${mention('left:14px;top:100px')}</div>
    <section style="min-height:568px;margin-bottom:-24px;padding-bottom:28px;display:flex;flex-direction:column;background:var(--bloc)"><h1 class="titre2" style="padding:16px 16px 0">Créer un segment</h1><p class="legende" style="padding:2px 16px 0">Glisse les deux poignées sur le profil.</p>
      <svg role="img" aria-label="Profil de la sortie, avec le début et la fin du segment" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}" style="margin:8px 16px 0;overflow:visible"><path d="${p.surface}" fill="var(--doux)"/><path d="M${dans}L${x1} ${h}L${x0} ${h}Z" fill="var(--vif)"/><path d="${p.ligne}" fill="none" stroke="var(--fait)" stroke-width="3" stroke-linejoin="round"/><path d="M${dans}" fill="none" stroke="var(--rose)" stroke-width="4.5" stroke-linejoin="round"/>${poigneeP(x0)}${poigneeP(x1)}</svg>
      <div style="padding:12px 16px 0;display:flex;justify-content:space-between;align-items:baseline"><span class="chiffre-detail">5,8<span class="unite"> km</span></span><span class="chiffre-detail">${MONTEE_COTE}<span class="unite"> m</span></span><span class="chiffre-detail">5,0<span class="unite"> %</span></span></div>
      <div class="choisis" style="padding:14px 16px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px">${borne('Début', virgule(COTE.de / 1000, 2))}${borne('Fin', virgule(COTE.a / 1000, 2))}</div>
      <div style="padding:14px 16px 0"><div class="champ"><span class="libelle">Nom</span><span class="valeur">Côte de 5,8 km</span></div></div>
      <div style="margin-top:auto;padding:16px 16px 0"><button class="bouton" style="width:100%">Créer le segment</button></div></section>`);
}

export const SORTIES = [
  { n: 30, nom: 'accueil', titre: 'Accueil, version 1.0', dessine: accueil },
  { n: 31, nom: 'detail-sortie', titre: "Détail d'une sortie, version 1.0", dessine: detail },
  { n: 32, nom: 'moi', titre: 'Moi, version 1.0', dessine: moi },
  { n: 33, nom: 'mes-sorties', titre: 'Mes sorties par mois', dessine: parMois },
  { n: 34, nom: 'statistiques', titre: 'Statistiques et records', dessine: statistiques },
  { n: 35, nom: 'mes-segments', titre: 'Mes segments', dessine: mesSegments },
  { n: 36, nom: 'segment', titre: 'Un segment', dessine: segment },
  { n: 37, nom: 'creer-un-segment', titre: 'Créer un segment', dessine: creerSegment },
];
