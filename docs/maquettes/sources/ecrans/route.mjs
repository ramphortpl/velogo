// Sur la route : en selle, guidage, carte pendant la sortie, pause, notification.
import { ic, bi, titreCache, carte, reperes, mention, boutonsCarte, position, boussole, pastilles, bordProfil, profilSuivi, hautSelle, sousCases, SANS_GPS, commandes } from '../outils/pieces.mjs';
import { altitudeA } from '../outils/traces.mjs';
import { BOUCLE, CORNICHE, EN_ROUTE, GUIDEE, kmA, monteeA } from '../outils/exemples.mjs';
import { GUIDAGE } from '../cartes.mjs';

const petite = BOUCLE.t; const grande = CORNICHE.t;
const km = (m) => kmA(BOUCLE, m);
const TOUS = ['clair', 'sombre', 'soleil'];

export const tuile = (nom, valeur, unite = '', pente = '') => `<div class="${pente ? `pente ${pente}` : ''}"><div class="l">${nom}</div><div class="c">${valeur}<span class="unite">${unite ? ` ${unite}` : ''}</span></div></div>`;
const bande = (haut, distance, duree) => `<div class="bande" style="top:${haut}px"><div><div class="l">Distance</div><div class="c">${distance}<span class="unite"> km</span></div></div><div><div class="l">Durée</div><div class="c tnum">${duree}</div></div></div>`;
/** Les six cases, toujours à la même place, avec ou sans guidage. Une pente inconnue s'écrit « – ». */
const tuiles = (t) => `<div class="tuiles" style="top:514px">${tuile('Pente', t.pente, t.pente === '–' ? '' : '%', sensPente(t.pente))}${tuile('Montée', t.montee, 'm')}${tuile('Altitude', t.altitude, 'm')}${tuile('Moyenne', t.moyenne, 'km/h')}${tuile('Max', t.max)}${tuile('Vent', '14', 'km/h')}</div>`;
/** Au-delà de ±4 % (cahier, 3.3), la case se remplit : rose quand ça monte, foncé quand ça descend. */
const sensPente = (p) => { const v = Number(p.replace(',', '.').replace('−', '-')); return v > 4 ? 'monte' : v < -4 ? 'descend' : ''; };

function enSelle(T, { vitesse = EN_ROUTE.vitesse, pente = EN_ROUTE.pente, haut = hautSelle(), repos = false, reprendre = false, unite, alerte } = {}) {
  return `<div class="ecran selle ${repos ? 'repos' : ''}" style="width:${T.L}px;height:${T.H}px">
    ${titreCache('Sortie en cours')}${haut}
    <div class="vitesse abs" style="left:0;right:8px;top:100px">${vitesse}</div>
    ${unite ?? `<div class="abs" style="right:22px;top:254px;font:700 22px/28px Archivo">km/h</div>`}
    <div class="abs" style="left:0;top:296px;width:${T.L}px;height:92px">${bordProfil(grande, { l: T.L, h: 92, couleur: 'var(--selle-route)', fond: 'var(--bande)', trait: 5, a: EN_ROUTE.metres })}</div>
    ${bande(386, EN_ROUTE.km, EN_ROUTE.duree)}
    ${tuiles({ ...EN_ROUTE, pente })}${sousCases({ alerte })}
    ${commandes({ reprendre })}
  </div>`;
}
const etiquette = (texte) => `<div class="abs etat" style="right:16px;top:250px">${texte}</div>`;

const reste = (x) => `<div class="tnum" style="margin:0 16px;padding:9px 0 11px;border-top:1px solid var(--guide-filet);display:flex;gap:18px;font:600 17px/21px Archivo">${x}</div>`;
export const manoeuvre = (icone, distance, unite, rue, dessous) => `
  <div style="display:flex;align-items:center;gap:10px;padding:0 6px 0 12px">${ic(icone, 72)}
    <div class="large" style="flex:1;font:800 48px/54px Archivo;font-stretch:112.5%;letter-spacing:-.02em">${distance}<span class="unite" style="font-size:24px;letter-spacing:0"> ${unite}</span></div>${bi('close', 'Arrêter le guidage', 30, 60)}</div>
  <div style="padding:1px 16px 9px;font:700 21px/26px Archivo">${rue}</div>
  ${reste(dessous)}`;
export const alerte = (titre, dessous, encore) => `
  <div style="display:flex;align-items:center;gap:10px;padding:4px 6px 0 14px">${ic('warning-plein', 58)}
    <div class="large" style="flex:1;font:800 29px/33px Archivo;font-stretch:112.5%;letter-spacing:-.01em">${titre}</div>${bi('close', 'Arrêter le guidage', 30, 60)}</div>
  <div style="padding:6px 16px 9px;font:700 21px/26px Archivo">${dessous}</div>
  <div style="margin:0 16px;padding:9px 0 12px;border-top:1px solid var(--guide-filet);font:600 17px/21px Archivo">${encore}</div><div class="rayures"></div>`;

const petit = (l, c, u = '') => `<div><div style="font:600 14px/18px Archivo">${l}</div><div class="tnum" style="font:800 27px/33px Archivo;letter-spacing:-.02em;white-space:nowrap">${c}<span class="unite" style="font-size:14px;font-weight:600">${u ? ` ${u}` : ''}</span></div></div>`;
const grandeVitesse = (v) => `<div><div style="font:600 14px/18px Archivo">km/h</div><div style="font:900 56px/52px Archivo;letter-spacing:-.04em;white-space:nowrap">${v}</div></div>`;
/** En guidage, pas de bouton d'orientation : la carte suit toujours la marche. */
const EN_GUIDAGE = ['tout', 'fond', 'centre'];
/** Les boutons de la carte, `ecart` dp au-dessus du panneau : ils montent avec lui. */
const outils = (noms, ecart = 40) => boutonsCarte(noms, `right:12px;bottom:calc(100% + ${ecart}px)`, { t: 28, zone: 60 });
/** Le panneau du bas quand la carte est affichée : vitesse, distance, durée, et les deux boutons sous le pouce. */
function panneau({ vitesse, distance, duree, bord, boutons = EN_GUIDAGE, ecart }) {
  return `<div class="panneau">${bord}${outils(boutons, ecart)}
    <div style="padding:9px 18px 0 20px;display:flex;justify-content:space-between;align-items:flex-end">
      ${grandeVitesse(vitesse)}${petit('Distance', distance, 'km')}${petit('Durée', duree)}</div>
    ${commandes({ h: 82 })}</div>`;
}
/** Guidage sans enregistrement : le fond perd son vert vif, comme en pause, et un seul bouton propose d'enregistrer. */
const panneauSansSortie = ({ vitesse, bord }) => `<div class="panneau selle repos">${bord}${outils(EN_GUIDAGE)}
    <div style="padding:9px 18px 0 20px;display:flex;gap:30px;align-items:center">${grandeVitesse(vitesse)}<div style="font:600 17px/22px Archivo;text-wrap:balance">La sortie ne s'enregistre pas.</div></div>
    <div class="commandes" style="bottom:34px"><button class="reprendre" style="height:82px">Enregistrer la sortie</button></div></div>`;

/** La carte pendant la sortie. `tete` : le bandeau du haut, sa classe et son contenu ; les pastilles, la mention et la boussole le suivent. */
function surCarte(T, { nom, classe = 'guide', tete, bas, extra = '' }) {
  const r = reperes(nom).reperes;
  return `<div class="ecran" style="width:${T.L}px;height:${T.H}px;background:var(--bloc)">
    ${carte(T, nom)}${extra}${position(r.position, { sens: 0, incline: nom !== 'sortie', precision: 0, t: 1.25 })}
    <div class="${classe} abs" style="left:0;right:0;top:0;padding-top:92px">${tete}
      ${pastilles('left:12px;right:12px;top:calc(100% + 10px)', { h: 56 })}${mention('left:14px;top:calc(100% + 72px)')}
      <div class="pose" style="right:12px;top:calc(100% + 74px)">${boussole(-reperes(nom).cap, 56)}</div></div>
    ${bas}</div>`;
}
const FAIT = GUIDAGE.position; const RESTE = petite.total - FAIT;
const bordSuivi = (T, fait, options = {}) => profilSuivi(petite, fait, { l: T.L, h: 58, style: 'left:0;top:-57px', ...options });
export const RESTANT = `<span>${km(RESTE)} km</span><span>${GUIDEE.reste}</span><span style="margin-left:auto">arrivée à ${GUIDEE.arrivee}</span>`;

function guidage(T, { enregistre = true } = {}) {
  const haut = enregistre ? { vers: 'chiffres' } : { vers: 'rien', etat: 'Guidage seul', point: 'creux' };
  return surCarte(T, { nom: 'guidage',
    tete: `${hautSelle({ heure: GUIDEE.heure, ...haut })}${manoeuvre('turn_right', '150', 'm', "À droite · Avenue du Cap d'Ail", RESTANT)}`,
    bas: enregistre ? panneau({ vitesse: GUIDEE.vitesse, distance: km(FAIT), duree: GUIDEE.duree, bord: bordSuivi(T, FAIT) })
      : panneauSansSortie({ vitesse: GUIDEE.vitesse, bord: bordSuivi(T, FAIT, { couleur: 'var(--fait)', fond: 'var(--repos)' }) }) });
}
function hors(T) {
  return surCarte(T, { nom: 'hors', classe: 'guide alerte',
    tete: `${hautSelle({ vers: 'chiffres', heure: '9:57' })}${alerte('Hors itinéraire', 'Rejoins le tracé (à 60 m)', 'Je recalcule si tu continues')}`,
    bas: panneau({ vitesse: '19,8', distance: km(FAIT + 230), duree: '25:14', bord: bordSuivi(T, FAIT + 150) }) });
}
function arrivee(T) {
  const r = reperes('arrivee').reperes;
  return surCarte(T, { nom: 'arrivee',
    extra: `<svg role="img" aria-label="Arrivée" class="abs" style="left:${r.arrivee[0] - 8}px;top:${r.arrivee[1] - 62}px" width="52" height="66" viewBox="0 0 52 66"><path d="M8 4V62" stroke="var(--repere-bord)" stroke-width="10" stroke-linecap="round"/><path d="M10 5H46V31H10Z" fill="none" stroke="var(--repere-bord)" stroke-width="8"/><path d="M8 4V62" stroke="var(--repere)" stroke-width="5" stroke-linecap="round"/><path d="M10 5H46V31H10Z" fill="var(--repere-bord)" stroke="var(--repere)" stroke-width="2.5"/><path d="M10 5H19V14H10ZM28 5H37V14H28ZM19 14H28V23H19ZM37 14H46V23H37ZM10 23H19V31H10ZM28 23H37V31H28Z" fill="var(--repere)"/></svg>`,
    tete: `${hautSelle({ vers: 'chiffres', heure: '10:10' })}
      <div style="display:flex;align-items:center;gap:12px;padding:0 6px 0 14px">${ic('sports_score', 60)}<div class="large" style="flex:1;font:800 40px/54px Archivo;font-stretch:112.5%;letter-spacing:-.02em">Arrivée</div>${bi('close', 'Arrêter le guidage', 30, 60)}</div>
      <div style="padding:1px 16px 9px;font:700 21px/26px Archivo">Tu es à destination.</div>
      <div class="tnum" style="margin:0 16px;padding:9px 0 11px;border-top:1px solid var(--guide-filet);font:600 17px/21px Archivo">La sortie s'enregistre toujours.</div>`,
    bas: panneau({ vitesse: '8,2', distance: BOUCLE.km, duree: '38:20', bord: bordSuivi(T, petite.total - 12) }) });
}
function guidageChiffres(T) {
  return `<div class="ecran selle" style="width:${T.L}px;height:${T.H}px">
    ${titreCache('Sortie guidée en cours')}
    <div class="guide abs" style="left:0;right:0;top:0;padding-top:92px">${hautSelle({ heure: GUIDEE.heure })}
      <div style="display:flex;align-items:center;gap:10px;padding:0 6px 6px 12px">${ic('turn_right', 72)}<div style="flex:1;min-width:0"><div class="large" style="font:800 42px/46px Archivo;font-stretch:112.5%;letter-spacing:-.02em">150<span class="unite" style="font-size:22px;letter-spacing:0"> m</span></div><div style="font:700 17px/21px Archivo">Avenue du Cap d'Ail</div></div>${bi('close', 'Arrêter le guidage', 30, 60)}</div>
      ${reste(RESTANT)}</div>
    <div class="vitesse guidee abs" style="left:0;right:62px;top:212px">${GUIDEE.vitesse}</div>
    <div class="abs" style="right:22px;top:290px;font:700 20px/26px Archivo">km/h</div>
    <div class="abs" style="left:0;top:334px;width:${T.L}px;height:54px">${profilSuivi(petite, FAIT, { l: T.L, h: 54, fond: 'var(--bande)', trait: 5, style: 'left:0;bottom:-1px' })}</div>
    ${bande(386, km(FAIT), GUIDEE.duree)}
    ${tuiles({ ...GUIDEE, montee: monteeA(BOUCLE, FAIT), altitude: Math.round(altitudeA(petite, FAIT)) })}${sousCases()}
    ${commandes()}</div>`;
}
function sortieCarte(T) {
  return surCarte(T, { nom: 'sortie', classe: 'selle dessus', tete: hautSelle({ vers: 'chiffres' }),
    bas: panneau({ boutons: ['fond', 'marche', 'centre'], ecart: 76, vitesse: EN_ROUTE.vitesse, distance: EN_ROUTE.km, duree: EN_ROUTE.duree, bord: bordProfil(grande, { l: T.L, h: 66, couleur: 'var(--selle-route)', fond: 'var(--selle)', trait: 5, a: EN_ROUTE.metres, plein: true, style: 'left:0;top:-65px' }) }) });
}

/** L'écran verrouillé : Android dessine la notification, VeloGo n'en choisit que les textes, l'icône et le bouton. */
function notification(T) {
  const clair = T.nom === 'clair'; const plaque = clair ? '#F4F7F5' : '#1B2421'; const encre = clair ? '#111A17' : '#EEF3F1'; const encre2 = clair ? '#4A5651' : '#B3C0BA';
  const carteN = (titre, texte, bouton, minute = '') => `<div data-android style="margin:0 12px 10px;padding:14px 16px ${bouton ? 4 : 14}px;border-radius:22px;background:${plaque};color:${encre}">
    <div style="display:flex;align-items:center;gap:8px;font:500 13px/18px Archivo;color:${encre2}"><span style="width:24px;height:24px;border-radius:50%;background:#014A38;color:#FFFFFF;display:flex;align-items:center;justify-content:center">${ic('pedal_bike', 17)}</span>VeloGo${minute}</div>
    <div style="margin-top:7px;font:700 17px/22px Archivo">${titre}</div><div class="tnum" style="font:400 16px/22px Archivo">${texte}</div>
    ${bouton ? `<button style="height:48px;font:700 16px/20px Archivo;color:${clair ? '#014A38' : '#01CD95'}">${bouton}</button>` : ''}</div>`;
  const verrou = (heure, cartes, note) => `<div class="vue"><div class="ecran plein" style="background:${clair ? '#5F7169' : '#070B0A'};color:#FFFFFF">
    <div class="abs" style="left:0;right:0;top:74px;text-align:center"><div style="display:flex;justify-content:center">${ic('lock', 22)}</div><div class="tnum" style="margin-top:16px;font:500 82px/88px Archivo">${heure}</div><div style="font:500 17px/24px Archivo">jeudi 24 décembre</div></div>
    <div class="abs" style="left:0;right:0;top:296px">${cartes}</div>
    <div class="abs" style="left:50%;bottom:10px;width:120px;height:4px;margin-left:-60px;border-radius:2px;background:#FFFFFF"></div></div><div class="note">${note}</div></div>`;
  return `<div class="planche">
    ${verrou(EN_ROUTE.heure, carteN('Enregistrement en cours', `${EN_ROUTE.km} km · ${EN_ROUTE.duree}`, 'Pause') + carteN('Pluie dans 25 min', 'Vers 10:30, une averse légère', '', ' · maintenant'), 'Pendant la sortie, avec une alerte pluie')}
    ${verrou('10:21', carteN('Sortie en pause', '21,4 km · 58:10', 'Reprendre'), 'En pause : le même bouton reprend')}
    ${verrou('10:12', carteN("À l'arrêt — reprise automatique", '20,3 km · 55:48', 'Pause'), 'Arrêt au feu, pause automatique')}</div>`;
}

export const ROUTE = [
  { n: 9, nom: 'en-selle', titre: 'En selle', themes: ['soleil'], dessine: (T) => enSelle(T) },
  { n: 9, nom: 'gps-perdu', titre: 'En selle, GPS perdu', themes: TOUS, dessine: (T) => enSelle(T, { vitesse: '–', pente: '–', alerte: SANS_GPS }) },
  { n: 11, nom: 'guidage', titre: 'Guidage', themes: TOUS, dessine: (T) => guidage(T) },
  { n: 11, nom: 'guidage-seul', titre: 'Guidage, sans enregistrer', dessine: (T) => guidage(T, { enregistre: false }) },
  { n: 12, nom: 'hors-itineraire', titre: 'Hors itinéraire', themes: TOUS, dessine: hors },
  { n: 13, nom: 'arrivee', titre: 'Arrivée', themes: TOUS, dessine: arrivee },
  { n: 14, nom: 'guidage-chiffres', titre: 'Guidage, côté chiffres', themes: TOUS, dessine: guidageChiffres },
  { n: 15, nom: 'sortie-sur-la-carte', titre: 'La sortie sur la carte', themes: TOUS, dessine: sortieCarte },
  { n: 16, nom: 'en-pause', titre: 'En pause', themes: TOUS, dessine: (T) => enSelle(T, { vitesse: '0,0', pente: '0,0', haut: hautSelle({ etat: 'Sortie en pause', point: 'pause', heure: '10:07' }), repos: true, reprendre: true, unite: etiquette('EN PAUSE') }) },
  { n: 16, nom: 'a-l-arret', titre: "À l'arrêt", themes: TOUS, dessine: (T) => enSelle(T, { vitesse: '0,0', pente: '0,0', haut: hautSelle({ etat: 'Reprise automatique', heure: '10:07' }), unite: etiquette("À L'ARRÊT") }) },
  { n: 50, nom: 'notification', titre: 'Notification, écran verrouillé', planche: true, dessine: notification },
];
