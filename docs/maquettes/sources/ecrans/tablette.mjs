// La tablette, en paysage : onglets à gauche, listes à largeur bornée, vitesse à gauche.
import { ic, bi, titreCache, ongletsCote, carte, reperes, mention, boutonsCarte, numero, position, boussole, pastilles, bordProfil, profilSuivi, hautSelle, sousCases, commandes } from '../outils/pieces.mjs';
import { profil } from '../outils/traces.mjs';
import { BOUCLE, CORNICHE, EN_ROUTE, GUIDEE, kmA } from '../outils/exemples.mjs';
import { GUIDAGE } from '../cartes.mjs';
import { semaine, sortie, MATIN, MARDI, donneesCorniche, echelle } from './sorties.mjs';
import { selecteurs, chiffresTrace, actionsTrace, natureDesVoies, ligneMeteo } from './itineraires.mjs';

const petite = BOUCLE.t; const grande = CORNICHE.t;
const cadre = (corps, classe = '') => `<div class="ecran ${classe}" style="width:1280px;height:800px">${corps}</div>`;
const colonne = (x, l, corps, style = '') => `<div class="abs" data-defile style="left:${x}px;top:0;width:${l}px;height:800px;overflow:hidden;${style}">${corps}</div>`;

function accueil(T) {
  const l = 738; const p = profil(grande, l, 104, { plein: true, bas: 10, haut: 24 }); const haut = p.pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  return cadre(`${ongletsCote('Accueil')}
    ${colonne(92, 390, `<div style="height:76px;padding:22px 16px 0;background:var(--bloc)"><h1 class="titre">Accueil</h1></div>${semaine}${sortie(T, { ...MATIN, choisie: true })}${sortie(T, MARDI)}`)}
    ${colonne(492, 788, `<div style="position:relative;height:380px">${carte(T, 'tablette-detail')}${mention('left:16px;top:14px')}<div class="pose" style="right:16px;top:16px">${bi('ios_share', 'Partager la trace GPX')}${bi('more_horiz', "Plus d'actions")}</div>${bordProfil(grande, { l: 788, h: 100 })}</div>
      <div style="padding:10px 24px 0;display:flex;align-items:flex-end;justify-content:space-between"><div><h2 class="titre-sortie">${CORNICHE.nom}</h2><p class="legende">${CORNICHE.quand}</p><div style="margin-top:4px;font:800 82px/84px Archivo;font-stretch:112.5%;letter-spacing:-.045em">${CORNICHE.km}<span class="unite" style="font:700 24px/30px Archivo;letter-spacing:0"> km</span></div></div>
        <div style="padding-bottom:6px;display:grid;grid-template-columns:repeat(3,112px);row-gap:12px">${donneesCorniche}</div></div>
      <div style="margin-top:20px;border-top:10px solid var(--fond);padding:16px 24px 0"><h2 class="titre2">Profil</h2><svg role="img" aria-label="Profil d'altitude, de ${CORNICHE.bas} à ${CORNICHE.haut} mètres" width="${l}" height="104" viewBox="0 0 ${l} 104" style="overflow:visible"><path d="${p.surface}" fill="var(--vif)"/><path d="${p.ligne}" fill="none" stroke="var(--rose)" stroke-width="4" stroke-linejoin="round"/><text x="${haut[0]}" y="${haut[1] - 9}" text-anchor="middle" fill="var(--texte)" style="font:700 14px Archivo">${CORNICHE.haut} m</text></svg>${echelle([0, 5, 10, 15, 20, 25], (k) => p.x(k * 1000), l, 0)}</div>`, 'background:var(--bloc)')}`);
}
function itineraire(T) {
  const r = reperes('tablette-itineraire').reperes; const p = profil(petite, 358, 104, { plein: true, bas: 6, haut: 26 }); const haut = p.pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  return cadre(`${ongletsCote('Itinéraires')}<div class="abs" style="left:492px;top:0;width:788px;height:800px">${carte(T, 'tablette-itineraire')}${mention('left:16px;top:14px')}${Object.entries(r).map(([k, q]) => numero(q, k)).join('')}
      ${boutonsCarte(['annuler', 'retablir'], 'left:16px;bottom:24px', { ligne: true })}${boutonsCarte(['tout', 'fond', 'centre'], 'right:16px;bottom:24px')}</div>
    ${colonne(92, 400, `${titreCache('Itinéraires')}<div style="margin:20px 16px 0;height:54px;display:flex;align-items:center;border-radius:8px;background:var(--doux)"><button aria-label="Chercher un lieu" style="flex:1;height:54px;padding-left:14px;display:flex;align-items:center;gap:12px;font:500 17px/22px Archivo;color:var(--texte2)">${ic('search', 25, 'color:var(--texte)')}Où vas-tu ?</button>${bi('bookmark', 'Mes itinéraires')}${bi('more_horiz', "Plus d'actions")}</div>
      <div style="padding-top:18px">${chiffresTrace('fixe')}</div>
      <section style="padding:14px 16px 0"><h2 class="nom">Profil</h2><svg role="img" aria-label="Profil de l'itinéraire" width="358" height="104" viewBox="0 0 358 104" style="overflow:visible"><path d="${p.surface}" fill="var(--doux)"/><path d="${p.ligne}" fill="none" stroke="var(--bleu)" stroke-width="4" stroke-linejoin="round"/><text x="${haut[0]}" y="${haut[1] - 10}" text-anchor="middle" fill="var(--texte)" style="font:700 14px Archivo">${Math.round(p.max)} m</text></svg></section>
      ${natureDesVoies}${ligneMeteo()}
      <div class="abs" style="left:0;right:0;bottom:18px">${selecteurs()}${actionsTrace()}</div>`, 'background:var(--bloc)')}`);
}
const tuile = (l, v, u = '', pente = '') => `<div class="${pente ? `pente ${pente}` : ''}"><div style="font:600 17px/22px Archivo">${l}</div><div class="tnum" style="font:800 52px/58px Archivo;letter-spacing:-.02em">${v}<span class="unite" style="font-size:20px;font-weight:600">${u ? ` ${u}` : ''}</span></div></div>`;
function enSelle() {
  const bande = (l, v, u = '') => `<div><div style="font:600 18px/23px Archivo">${l}</div><div class="tnum" style="font:800 64px/70px Archivo;font-stretch:112.5%;letter-spacing:-.03em">${v}<span class="unite" style="font-size:22px;font-weight:700">${u ? ` ${u}` : ''}</span></div></div>`; const e = EN_ROUTE;
  return cadre(`${titreCache('Sortie en cours')}${hautSelle({ style: 'top:22px;padding:0 24px 0 32px;font-size:22px' })}
    <div class="vitesse abs" style="left:0;width:690px;top:110px;font-size:300px;line-height:290px">${e.vitesse}</div><div class="abs" style="left:560px;top:404px;font:700 32px/40px Archivo">km/h</div>
    <div class="abs" style="left:0;top:470px;width:690px;height:150px">${bordProfil(grande, { l: 690, h: 150, couleur: 'var(--selle-route)', fond: 'var(--bande)', trait: 7, a: e.metres, plein: true, bas: 14 })}</div>
    <div class="abs" style="left:0;top:618px;width:690px;height:182px;padding:22px 32px 0;background:var(--bande);color:var(--sur-bande);display:grid;grid-template-columns:1fr 1fr">${bande('Distance', e.km, 'km')}${bande('Durée', e.duree)}</div>
    <div class="abs" style="left:746px;right:32px;top:122px;display:grid;grid-template-columns:1fr 1fr;row-gap:46px;column-gap:24px">${tuile('Pente', e.pente, '%', 'monte')}${tuile('Montée', e.montee, 'm')}${tuile('Altitude', e.altitude, 'm')}${tuile('Moyenne', e.moyenne, 'km/h')}${tuile('Max', e.max, 'km/h')}${tuile('Vent', '14', 'km/h')}</div>
    ${sousCases({ style: 'left:746px;right:32px;top:520px;padding:0;font-size:21px' })}
    <div class="abs" style="left:730px;right:16px;bottom:0;height:190px">${commandes({ h: 124, bas: 32 })}</div>`, 'selle');
}
function guidage(T) {
  const j = reperes('tablette-guidage'); const fait = GUIDAGE.position; const km = (m) => kmA(BOUCLE, m); const g = GUIDEE;
  return cadre(`<div class="abs" style="left:490px;top:0;width:790px;height:800px">${carte(T, 'tablette-guidage')}${mention('left:16px;bottom:16px', { sens: 'haut' })}${position(j.reperes.position, { sens: 0, incline: true, precision: 0, t: 1.5 })}
      ${pastilles('left:16px;right:16px;top:20px', { h: 56 })}<div class="pose" style="right:16px;top:86px">${boussole(-j.cap, 56)}</div>
      ${boutonsCarte(['tout', 'fond', 'centre'], 'right:16px;bottom:24px', { t: 30, zone: 64 })}</div>
    ${colonne(0, 490, `${titreCache('Guidage')}<div class="guide" style="padding:82px 0 8px">${hautSelle({ vers: 'chiffres', heure: g.heure, style: 'top:14px;padding:0 14px 0 24px;font-size:20px' })}
        <div style="display:flex;align-items:center;gap:14px;padding:0 14px 0 18px">${ic('turn_right', 104)}<div style="flex:1;font:800 72px/78px Archivo;font-stretch:112.5%;letter-spacing:-.02em">150<span class="unite" style="font-size:34px;letter-spacing:0"> m</span></div>${bi('close', 'Arrêter le guidage', 34, 64)}</div>
        <div style="padding:4px 24px 14px;font:700 26px/32px Archivo">À droite · Avenue du Cap d'Ail</div><div class="tnum" style="margin:0 24px;padding:13px 0 16px;border-top:1px solid var(--guide-filet);display:flex;gap:24px;font:600 20px/25px Archivo"><span>${km(petite.total - fait)} km</span><span>${g.reste}</span><span style="margin-left:auto">arrivée à ${g.arrivee}</span></div></div>
      <div class="abs selle" style="left:0;right:0;bottom:0;height:476px"><div style="padding:22px 24px 0"><div style="font:900 132px/126px Archivo;letter-spacing:-.05em">${g.vitesse}<span class="unite" style="font:700 26px/32px Archivo;letter-spacing:0"> km/h</span></div></div>
        <div class="abs" style="left:0;top:154px;width:490px;height:60px">${profilSuivi(petite, fait, { l: 490, h: 60, fond: 'var(--bande)', trait: 5, style: 'left:0;bottom:-1px' })}</div>
        <div class="abs" style="left:0;right:0;top:212px;bottom:0;padding:12px 24px 0;background:var(--bande);color:var(--sur-bande);display:grid;grid-template-columns:1fr 1fr 1fr;align-content:start">${[['Distance', km(fait), 'km'], ['Durée', g.duree, ''], ['Moyenne', g.moyenne, 'km/h']].map(([l, v, u]) => `<div><div style="font:600 16px/21px Archivo">${l}</div><div class="tnum" style="font:800 38px/44px Archivo;letter-spacing:-.02em;white-space:nowrap">${v}<span class="unite" style="font-size:17px;font-weight:600">${u ? ` ${u}` : ''}</span></div></div>`).join('')}</div>
        <div class="guidon">${commandes({ h: 112, bas: 26 })}</div></div>`, 'background:var(--selle)')}`);
}

export const TABLETTE = [
  { n: 43, nom: 'accueil', titre: 'Tablette : accueil', tablette: true, dessine: accueil },
  { n: 44, nom: 'itineraires', titre: 'Tablette : itinéraires', tablette: true, dessine: itineraire },
  { n: 45, nom: 'en-selle', titre: 'Tablette : en selle', tablette: true, dessine: enSelle },
  { n: 46, nom: 'guidage', titre: 'Tablette : guidage', tablette: true, dessine: guidage },
];
