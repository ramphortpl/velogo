// L'onglet « Itinéraires » : tracer, chercher, retoucher, détailler, enregistrer, partager.
import { ic, bi, titreCache, barreRetour, fleche, onglets, sousCarte, carte, reperes, mention, MENTION, boutonsCarte, numero, rond, position, bordProfil, vignetteTrace } from '../outils/pieces.mjs';
import { profil } from '../outils/traces.mjs';
import { BOUCLE, CORNICHE, kmA, monteeA } from '../outils/exemples.mjs';
import { POINTS_KM } from '../cartes.mjs';
import { voileSur, teteFeuille } from './avant.mjs';

const petite = BOUCLE.t; const EN_BREF = `${BOUCLE.duree} · ${BOUCLE.montee} m`;

const barreRecherche = (style = 'left:12px;right:12px;top:44px') => `<div class="pose" style="${style};height:54px">
  <button aria-label="Chercher un lieu" style="flex:1;height:54px;padding-left:14px;display:flex;align-items:center;gap:12px;font:500 17px/22px Archivo;color:var(--texte2)">${ic('search', 25, 'color:var(--texte)')}Où vas-tu ?</button>${bi('bookmark', 'Mes itinéraires')}${bi('more_horiz', "Plus d'actions")}</div>`;
const barreRouvert = `<div class="pose" style="left:12px;right:12px;top:44px;height:54px">${bi('close', 'Fermer cet itinéraire', 26)}<h1 class="nom" style="flex:1;font-size:17px">${BOUCLE.nom}</h1>${bi('more_horiz', "Plus d'actions")}</div>`;
const selecteur = (l, v) => `<button><span class="libelle" style="font-weight:400">${l}</span><span>${v}${ic('arrow_drop_down', 22)}</span></button>`;
export const selecteurs = (traceChoisi = 'Boucle') => `<div class="selecteurs">${selecteur('Vélo', 'VTC · Gravel')}${selecteur('Préférence', 'Le plus sûr')}${selecteur('Tracé', traceChoisi)}</div>`;
const sousChiffres = (texte, icone) => `<span style="display:flex;align-items:center;justify-content:flex-end;font:600 15px/20px Archivo;color:var(--texte2)">${texte}${icone ? ic(icone, 22) : ''}</span>`;
/** Ce que disent les chiffres du tracé : on peut les déplier, les replier, ils sont fixes (tablette), ou pas encore complets. */
const SUITE = { deplier: sousChiffres('Détails', 'keyboard_arrow_up'), replier: sousChiffres('Réduire', 'keyboard_arrow_down'), fixe: sousChiffres('durée et montée'), calcul: sousChiffres("Calcul de l'itinéraire…") };
export const chiffresTrace = (suite, { km = BOUCLE.km, bref = EN_BREF } = {}) => `<button class="cote-a-cote" aria-label="Détails du tracé" style="width:100%;height:56px;padding:0 16px;display:flex;align-items:flex-end;justify-content:space-between"><span class="chiffre-panneau">${km}<span class="unite"> km</span></span>
  <span style="text-align:right"><span class="chiffre" style="display:block">${bref}</span>${SUITE[suite]}</span></button>`;
/** Les deux boutons d'un tracé. Le temps du calcul, ils sont éteints, et « Calcul de l'itinéraire… » dit pourquoi. */
export const actionsTrace = ({ eteint = false, second = ['bookmark', "Enregistrer l'itinéraire"] } = {}) => { const d = eteint ? ' disabled' : ''; return `<div style="padding:10px 16px 0;display:flex;gap:10px"><button class="bouton" style="flex:1"${d}>Démarrer le guidage</button><button class="bouton carre" aria-label="${second[1]}"${d}>${ic(second[0], 27)}</button></div>`; };
const points = (choisi, sous = 9999) => { const r = reperes(choisi ? 'point' : 'itineraire').reperes; return Object.entries(r).filter(([, p]) => p[1] < sous).map(([k, p]) => numero(p, k, { choisi: k === choisi })).join(''); };

const ecranCarte = (corps) => `<div class="ecran plein" style="background:var(--bloc)">${corps}</div>`;
/** Le panneau d'un tracé : son profil en haut, et les boutons de la carte au-dessus. `a` : la distance déjà calculée. */
const panneauTrace = (corps, { a = petite.total, retouche = true } = {}) => sousCarte(558, corps, { onglet: 'Itinéraires', dessus: `
  ${boutonsCarte(['tout', 'fond', 'centre'], 'right:12px;bottom:calc(100% + 188px)', { pliable: true })}${retouche ? boutonsCarte(['annuler', 'retablir'], 'left:12px;bottom:calc(100% + 90px)', { ligne: true }) : ''}
  ${bordProfil(petite, { couleur: 'var(--bleu)', trait: 4, a, style: 'left:0;bottom:calc(100% - 1px)' })}` });

function fondItineraire(T) {
  return `${carte(T, 'itineraire', { alt: 'Carte : une boucle bleue par Èze et La Turbie' })}${mention('left:16px;top:106px')}${points()}${barreRecherche()}
    ${panneauTrace(`${chiffresTrace('deplier')}${selecteurs()}${actionsTrace()}`)}`;
}
const itineraires = (T) => ecranCarte(`${titreCache('Itinéraires')}${fondItineraire(T)}`);
/** Un itinéraire de « Mes itinéraires » : son tracé ne se retouche pas, la croix le range et rend la carte à dessiner. */
function rouvert(T) {
  return ecranCarte(`${carte(T, 'itineraire', { alt: 'Carte : une boucle bleue par Èze et La Turbie' })}${mention('left:16px;top:106px')}${rond(reperes('itineraire').reperes[1])}${barreRouvert}
    ${panneauTrace(`${chiffresTrace('deplier')}<p class="legende" style="min-height:60px;padding:20px 16px 0">VTC · Gravel, enregistré le 22 décembre</p>${actionsTrace({ second: ['ios_share', "Partager l'itinéraire"] })}`, { retouche: false })}`);
}
/** Le troisième point vient d'être posé : son tronçon est droit, en pointillé, et le reste ne bouge pas, jusqu'à la fin du calcul. */
function calcul(T) {
  const r = reperes('calcul').reperes; const [a, b] = [r[2], r[3]];
  return ecranCarte(`${titreCache('Itinéraires')}${carte(T, 'calcul', { alt: "Carte : un tracé bleu de Cap-d'Ail à Èze, puis une ligne droite vers La Turbie" })}
    <svg aria-hidden="true" class="abs" style="left:0;top:0" width="390" height="560"><path d="M${a.join(' ')}L${b.join(' ')}" fill="none" stroke="var(--bleu)" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/></svg>${mention('left:16px;top:106px')}
    ${Object.entries(r).map(([k, p]) => numero(p, k)).join('')}${barreRecherche()}
    ${panneauTrace(`${chiffresTrace('calcul', { km: kmA(BOUCLE, POINTS_KM[2]), bref: `17 min · ${monteeA(BOUCLE, POINTS_KM[2])} m` })}${selecteurs('Simple')}${actionsTrace({ eteint: true })}`, { a: POINTS_KM[2] })}`);
}

function vierge(T) {
  const r = reperes('vierge').reperes;
  return `<div class="ecran plein" style="background:var(--bloc)">${carte(T, 'vierge')}${mention('left:16px;top:106px')}${position(r.position)}${barreRecherche()}
    ${sousCarte(560, `<h1 class="titre2" style="padding:18px 16px 0">Touche la carte pour placer le départ.</h1>
      <div style="padding:14px 16px 0"><button class="bouton second" style="width:100%">${ic('my_location')}Partir de ma position</button></div>
      ${selecteurs('Simple')}`, { onglet: 'Itinéraires', dessus: boutonsCarte(['fond', 'centre'], 'right:12px;bottom:calc(100% + 18px)') })}</div>`;
}
function chercher() {
  // Réponses réelles du service d'adresses de l'IGN, le 24/12/2026.
  const lieux = [['Fort de la Revère', 'Èze', '2,4 km'], ['Fort de la Drête', 'La Trinité', '4,2 km'], ['Fort de Sainte-Agnès', 'Sainte-Agnès', '9,1 km'], ['Fort', 'Castillon', '14 km'], ['Fort Carré', '06600 Antibes', '27 km']];
  return `<div class="ecran plein" style="background:var(--bloc)">
    ${barreRetour('Chercher un lieu')}
    <div style="padding:6px 16px 0"><div class="champ actif" style="display:flex;align-items:center;padding-right:4px"><span style="flex:1"><span class="libelle">Ville, adresse ou lieu</span><span class="valeur">fort<span style="display:inline-block;width:2px;height:22px;margin-left:1px;vertical-align:-4px;background:var(--fonce)"></span></span></span>${bi('close', 'Effacer')}</div></div>
    <div class="filets" style="margin-top:12px">${lieux.map(([n, v, d]) => `<button class="ligne" style="width:100%;min-height:66px"><span class="corps"><span class="nom" style="display:block">${n}</span><span class="legende">${v}</span></span><span class="semi tnum second">${d}</span></button>`).join('')}</div>
    <p class="legende" style="padding:14px 16px;border-top:1px solid var(--filet)">Recherche de l'IGN, en France seulement.</p></div>`;
}
function pointTouche(T) {
  return `<div class="ecran plein" style="background:var(--bloc)">${carte(T, 'point')}${mention('left:16px;top:106px')}${points('2')}${barreRecherche()}
    ${sousCarte(584, `<div style="padding:16px 6px 0 16px;display:flex"><div style="flex:1"><h1 class="titre2">Étape 2 · Route de la Turbie</h1><p class="legende" style="margin-top:2px">06360 Èze, au km ${kmA(BOUCLE, POINTS_KM[2])}</p></div>${bi('close', 'Fermer', 24, 48, 'margin-top:-10px')}</div>
      <div class="choisis" style="padding:16px 16px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="bouton second">${ic('open_with')}Déplacer</button><button class="bouton efface">${ic('delete')}Supprimer</button></div>`, { onglet: 'Itinéraires' })}</div>`;
}
const NATURES = ['Routes', 'Grands axes', 'Petites routes', 'Chemins', 'Pistes cyclables'].map((nom) => [nom, petite.nature[nom] ?? 0]);
export const natureDesVoies = `<section style="padding:18px 16px 0"><h2 class="nom" style="padding-bottom:6px">Nature des voies</h2>
    ${NATURES.map(([nom, m]) => `<div class="nature"><span class="texte">${nom}</span><span style="height:20px;width:${m ? Math.max(1.5, (m / NATURES[0][1]) * 100) : 0}%;background:var(--fonce)"></span><span class="semi tnum droite">${m ? `${kmA(BOUCLE, m)} km` : 'aucune'}</span></div>`).join('')}
    <p class="legende" style="padding-top:6px">Dont ${Math.round(petite.nonRevetu / 10) * 10} m non revêtus.</p></section>`;
/** La météo du trajet : ses chiffres n'apparaissent que quand on la regarde, pour ne pas la demander à chaque point posé. */
export const ligneMeteo = (resume = '') => `<a class="ligne" style="margin-top:12px;padding-right:8px;border-top:1px solid var(--filet);border-bottom:1px solid var(--filet)">${ic('partly_cloudy_day')}<span class="corps"><span class="nom" style="display:block">Météo du trajet</span>${resume ? `<span class="legende">${resume}</span>` : ''}</span>${fleche}</a>`;
function details(T) {
  const p = profil(petite, 358, 120, { bas: 6, haut: 26, plein: true }); const haut = p.pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  return `<div class="ecran" style="background:var(--bloc)">
    <div class="abs" style="left:0;top:0;width:390px;height:210px;overflow:hidden">${carte(T, 'itineraire', { style: 'top:-56px' })}<div class="abs" style="left:0;right:0;top:-56px">${points(null, 300)}</div></div>${mention('left:16px;top:106px')}${barreRecherche()}
    <div style="position:relative;margin-top:204px;min-height:818px;padding-bottom:104px;background:var(--bloc);border-radius:8px 8px 0 0">
      <div style="padding:10px 0 2px"><div class="poignee"></div></div><div style="padding-top:8px">${chiffresTrace('replier')}</div>
      <section style="padding:18px 16px 0"><h2 class="nom">Profil</h2>
        <svg role="img" aria-label="Profil d'altitude, de ${Math.round(p.min)} à ${Math.round(p.max)} mètres" width="358" height="142" viewBox="0 0 358 142" style="overflow:visible"><path d="${p.surface}" fill="var(--doux)"/><path d="${p.ligne}" fill="none" stroke="var(--bleu)" stroke-width="4" stroke-linejoin="round"/>
          <text x="${haut[0]}" y="${haut[1] - 11}" text-anchor="middle" fill="var(--texte)" style="font:700 14px Archivo">${Math.round(p.max)} m</text>
          ${[0, 3, 6, 9, 12].map((k) => `<text x="${Math.min(350, Math.max(0, p.x(k * 1000)))}" y="138" text-anchor="${k ? 'middle' : 'start'}" fill="var(--texte2)" style="font:500 13px Archivo">${k ? k : '0 km'}</text>`).join('')}</svg></section>
      ${natureDesVoies}${ligneMeteo('9 à 12° · vent de face 14 km/h · sec')}
      ${selecteurs()}${actionsTrace()}${onglets('Itinéraires')}</div></div>`;
}
export const MES = [
  [BOUCLE.nom, 'petite-boucle', `${BOUCLE.km} km · ${EN_BREF}`, 'VTC · Gravel, 22 décembre'], ['La Grande Corniche', 'grande-corniche', `${CORNICHE.km} km · 1 h 18 · ${CORNICHE.montee} m`, 'Vélo de route, 20 décembre'],
  ['Col de la Madone', 'col-de-la-madone', '49,2 km · 2 h 55 · 1 318 m', 'Vélo de route, 5 décembre'], ['Peillon, le village perché', 'peillon', '32,2 km · 1 h 50 · 734 m', 'VTC · Gravel, 28 novembre'],
  ['Mont Agel', 'mont-agel', '28,0 km · 1 h 45 · 788 m', 'Vélo de route, 14 novembre'], ['Villefranche et le Cap-Ferrat', 'villefranche', '30,6 km · 1 h 32 · 727 m', 'Fichier GPX importé, 2 novembre'],
  ['Promenade des Anglais', 'promenade-nice', '9,1 km · 28 min · 8 m', 'VTC · Gravel, 19 octobre'],
];
function mes() {
  return `<div class="ecran" style="min-height:844px;padding-bottom:96px;background:var(--bloc)">${barreRetour('Mes itinéraires')}
    <div class="filets">${MES.map(([n, t, c, d]) => `<div class="ligne" style="min-height:90px;padding-right:6px">${vignetteTrace(t)}<span class="corps"><span class="nom" style="display:block">${n}</span><span class="tnum" style="display:block;margin-top:1px;font:500 15px/20px Archivo">${c}</span><span class="legende">${d}</span></span>${bi('more_horiz', `Actions pour ${n}`)}</div>`).join('')}</div>${onglets('Itinéraires')}</div>`;
}
/** L'affiche envoyée aux amis : 1 080 × 1 350 points, dessinée par l'appli. La même dans les deux thèmes. */
export function affiche({ deux = 'Dimanche 9 h, devant la mairie' } = {}) {
  const T = { nom: 'clair' }; const d = reperes('affiche').reperes.depart;
  return `<div class="ecran" data-theme="clair" style="width:540px;height:675px;background:var(--bloc)">
    ${carte(T, 'affiche')}${rond(d)}
    <span class="mention" style="left:20px;top:16px;font-size:12px">${MENTION}</span>
    <div class="abs" style="left:0;top:342px;width:540px;height:110px">${bordProfil(petite, { l: 540, h: 110, couleur: 'var(--bleu)', trait: 5 })}</div>
    <div class="abs" style="left:0;right:0;top:450px;bottom:0;padding:0 28px;background:var(--bloc)">
      <h1 class="large" style="font:800 35px/40px Archivo;font-stretch:112.5%;letter-spacing:-.01em">${BOUCLE.nom}</h1>
      <p class="second" style="margin-top:3px;font:600 21px/27px Archivo">${deux}</p>
      <div style="margin-top:12px;display:flex;align-items:flex-end;justify-content:space-between"><div class="large" style="font:800 76px/76px Archivo;font-stretch:112.5%;letter-spacing:-.04em">${BOUCLE.km}<span class="unite" style="font-size:24px;font-weight:700;letter-spacing:0"> km</span></div>
        <div style="padding-bottom:7px;display:flex;gap:26px"><div><div class="second" style="font:500 16px/20px Archivo">Montée</div><div class="tnum" style="font:700 27px/33px Archivo">${BOUCLE.montee} m</div></div><div><div class="second" style="font:500 16px/20px Archivo">Durée</div><div class="tnum" style="font:700 27px/33px Archivo">${BOUCLE.duree}</div></div></div></div>
      <div class="abs" style="left:28px;right:28px;bottom:16px;display:flex;align-items:center;gap:10px;font:600 16px/20px Archivo"><img src="/logo-288.webp" alt="" width="42" height="42">Itinéraire préparé avec VeloGo</div></div></div>`;
}
function partager(T) {
  return voileSur(T, fondItineraire(T), `${teteFeuille("Partager l'itinéraire")}
    <div style="padding:4px 16px 0;display:flex;gap:16px"><div data-reduit style="width:148px;height:185px;flex:none;overflow:hidden;box-shadow:0 0 0 1px var(--filet)"><div style="width:540px;transform:scale(.27407);transform-origin:0 0">${affiche()}</div></div>
      <p style="font:400 16px/23px Archivo">Une affiche à envoyer par message ou à poster dans ton groupe.</p></div>
    <div style="padding:18px 16px 0;display:grid;gap:12px"><div class="champ"><span class="libelle">Titre</span><span class="valeur">${BOUCLE.nom}</span></div><div class="champ"><span class="libelle">Deuxième ligne</span><span class="valeur">Dimanche 9 h, devant la mairie</span></div></div>
    <div style="padding:18px 16px 0;display:grid;gap:10px"><button class="bouton">${ic('ios_share')}Partager l'affiche</button><button class="bouton simple">Envoyer plutôt le fichier GPX</button></div>`);
}

export const ITINERAIRES = [
  { n: 22, nom: 'carte-vierge', titre: 'Carte vierge', dessine: vierge },
  { n: 22, nom: 'calcul-en-cours', titre: 'Un point de plus, calcul en cours', dessine: calcul },
  { n: 23, nom: 'chercher-un-lieu', titre: 'Chercher un lieu', dessine: chercher },
  { n: 24, nom: 'point-touche', titre: 'Un point touché', dessine: pointTouche },
  { n: 25, nom: 'details-du-trace', titre: 'Détails du tracé', dessine: details },
  { n: 26, nom: 'mes-itineraires', titre: 'Mes itinéraires', dessine: mes },
  { n: 27, nom: 'partager', titre: 'Partager un itinéraire', dessine: partager },
  { n: 28, nom: 'affiche', titre: "L'affiche", themes: ['clair'], dessine: () => affiche() },
  { n: 49, nom: 'itineraires', titre: 'Itinéraires, quatre onglets', dessine: itineraires },
  { n: 49, nom: 'itineraire-rouvert', titre: 'Un itinéraire enregistré, rouvert', dessine: rouvert },
];
