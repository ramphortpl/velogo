// Au lancement et avant de partir : démarrage, première ouverture, rouler, GPS, fonds de carte, Mapbox, météo.
import { ic, bi, titreCache, fleche, sousCarte, carte, reperes, mention, boutonsCarte, position, pastilles, vent, inter, interpoleY } from '../outils/pieces.mjs';
import { profil } from '../outils/traces.mjs';
import { BOUCLE, kmA } from '../outils/exemples.mjs';
import { POINTS_KM } from '../cartes.mjs';

const petite = BOUCLE.t;
export const voileSur = (T, fond, feuille) => `<div class="ecran plein">${fond}<div class="voile"></div><div class="feuille" style="padding-bottom:26px;overflow:hidden">${feuille}</div></div>`;
export const poignee = '<div style="padding:10px 0 4px"><div class="poignee"></div></div>';
export const teteFeuille = (titre, droite = '') => `${poignee}<div style="min-height:52px;padding:0 6px 0 16px;display:flex;align-items:center;justify-content:space-between"><h1 class="titre2">${titre}</h1>${droite || bi('close', 'Fermer')}</div>`;

/** Android ne laisse voir qu'un rond de 192 dp au centre : le logo y tient en entier. Le fond reste clair, même en sombre. */
function demarrage() {
  return `<div class="ecran plein" style="background:var(--plaque);display:flex;align-items:center;justify-content:center"><img src="/logo-288.webp" alt="VeloGo" width="136" height="136"></div>`;
}
function premiere(T) {
  return `<div class="ecran plein" style="background:var(--bloc)">
    ${carte(T, 'france')}${mention('left:14px;top:44px')}
    ${sousCarte(420, `<div style="padding:22px 16px 0"><h1 class="titre">Où es-tu ?</h1>
      <p style="margin-top:8px;font:400 16px/23px Archivo">Ta position sert à te montrer sur la carte et à enregistrer tes sorties.</p>
      <p style="margin-top:10px;font:400 16px/23px Archivo">Elle part, sans ton nom ni identifiant, vers Open-Meteo pour la météo (à 1 km près) et vers l'IGN pour l'altitude de tes sorties.</p>
      <button class="bouton" style="width:100%;margin-top:18px">Autoriser la position</button>
      <div style="text-align:center"><button class="lien" style="margin-top:2px">Confidentialité</button></div></div>`, { onglet: 'Rouler' })}</div>`;
}
/** L'écran 8, avec quatre onglets. Avec un itinéraire choisi, la carte le montre et son nom prend la place qu'il lui faut. */
function fondRouler(T, { gps = 'GPS ±8 m', etat = 'bon', itineraire = '' } = {}) {
  const fond = itineraire ? 'rouler-itineraire' : 'rouler';
  const choisi = (icone, nom, valeur) => `<button style="height:50px;min-width:0;display:flex;align-items:center;gap:10px" class="nom">${ic(icone, 26)}<span style="min-width:0"><span class="libelle" style="display:block;font-weight:400">${nom}</span><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${valeur}</span></span></button>`;
  const dessus = `${mention('left:12px;bottom:calc(100% + 6px)', { sens: 'haut' })}${boutonsCarte(itineraire ? ['tout', 'fond', 'centre'] : ['fond', 'centre'], 'right:12px;bottom:calc(100% + 46px)')}`;
  return `${carte(T, fond)}${position(reperes(fond).reperes.position)}${pastilles('left:12px;right:12px;top:44px', { gps, etat })}
    ${sousCarte(588, `<div class="choisis" style="height:74px;padding:0 16px;display:grid;grid-template-columns:${itineraire ? 'auto minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))'};column-gap:${itineraire ? 20 : 10}px;align-items:center">${choisi('pedal_bike', 'Vélo', 'VTC · Gravel')}${choisi('route', 'Itinéraire', itineraire || 'Aucun')}</div>
      <button class="bouton grand" style="margin:0 16px;width:358px">Démarrer</button>`, { onglet: 'Rouler', dessus })}`;
}
const rouler = (T, options) => `<div class="ecran plein" style="background:var(--bloc)">${titreCache('Rouler')}${fondRouler(T, options)}</div>`;

function gps(T) {
  return voileSur(T, fondRouler(T, { gps: 'Recherche GPS', etat: 'moyen' }), `${teteFeuille('Signal GPS')}
    <p style="padding:0 16px;font:400 16px/23px Archivo">Le GPS cherche ses satellites. Dehors, loin des murs et des arbres, il les trouve plus vite.</p>
    <div class="cote-a-cote" style="margin:14px 16px 0;padding:12px 0 14px;border-top:1px solid var(--filet);border-bottom:1px solid var(--filet);display:flex;align-items:flex-end;justify-content:space-between;gap:4px 16px"><div><div class="legende">Recherche depuis</div><div class="chiffre-ecran tnum">1:42</div></div><div class="tnum" style="padding-bottom:5px;font:600 16px/23px Archivo">7 satellites captés<br>2 utilisés</div></div>
    <p class="legende" style="padding:12px 16px 0">En attendant, la carte montre ta position approchée. Rien n'est enregistré avec elle.</p>
    <div style="padding:16px 16px 0"><button class="bouton" style="width:100%">Relancer le GPS</button>
      <button class="bouton second" style="width:100%;margin-top:10px">Réinitialiser le GPS</button><p class="legende" style="padding:7px 0 0">Repart de zéro : compte quelques minutes.</p>
      <button class="bouton simple" style="width:100%;margin-top:6px">Ouvrir les réglages de localisation</button></div>`);
}

const FONDS = [
  ['Plan', 'plan'], ['Mapbox', null], ['CyclOSM', 'cyclosm'], ['Plan IGN', 'ign'], ['Photos aériennes', 'photo'], ['Vélo hors ligne', 'hors-ligne'],
];
function fonds(T) {
  const case_ = ([nom, image], i) => {
    const oui = i === 0; const src = image === 'plan' || image === 'hors-ligne' ? `/cartes/fond-${image}-${T.nom}.webp` : `/images/fond-${image}.webp`;
    // Une image du ciel ou de l'IGN est assombrie en thème sombre, comme dans l'appli.
    const vignette = image ? `<img src="${src}" alt="" width="173" height="92" style="display:block;object-fit:cover;${T.nom === 'sombre' && !['plan', 'hors-ligne'].includes(image) ? 'filter:brightness(.62)' : ''}">`
      : `<span style="height:92px;display:flex;align-items:center;justify-content:center;background:var(--doux);color:var(--texte2)">${ic('lock', 30)}</span>`;
    return `<button style="width:173px;text-align:left"><span style="position:relative;display:block;border-radius:8px;overflow:hidden;${oui ? 'outline:3px solid var(--fonce);outline-offset:2px' : ''}">${vignette}${oui ? `<span style="position:absolute;right:6px;top:6px;width:28px;height:28px;border-radius:50%;background:var(--fonce);color:var(--sur-fonce);display:flex;align-items:center;justify-content:center">${ic('check', 20)}</span>` : ''}</span>
      <span class="nom" style="display:block;margin-top:8px">${nom}</span></button>`;
  };
  return voileSur(T, fondRouler(T), `${teteFeuille('Fond de carte')}
    <div style="padding:6px 16px 0;display:grid;grid-template-columns:173px 173px;gap:16px 12px">${FONDS.map(case_).join('')}</div>
    <a class="ligne" style="margin-top:14px;border-top:1px solid var(--filet);padding-right:8px">${ic('download')}<span class="corps"><span class="nom" style="display:block">Cartes hors ligne</span><span class="legende">2 régions sur ton téléphone</span></span>${fleche}</a>`);
}
function mapbox(T) {
  return `<div class="ecran plein">${fondRouler(T)}<div class="voile"></div>
    <div class="fenetre abs" style="left:24px;right:24px;top:176px">
      <h1 class="titre2">Afficher les cartes Mapbox ?</h1>
      <p style="margin-top:10px;font:400 16px/23px Archivo">Mapbox est une entreprise américaine. Pour t'envoyer ses cartes, elle reçoit :</p>
      <ul style="margin:8px 0 0;padding-left:20px;font:400 16px/23px Archivo"><li>l'adresse IP de ton téléphone et la zone que tu regardes ;</li><li>un numéro tiré au hasard, pour compter les appareils.</li></ul>
      <div style="margin-top:16px;padding:14px 0 0;border-top:1px solid var(--filet);display:flex;align-items:center;gap:14px"><span style="flex:1"><span class="nom" style="display:block">Envoyer mes statistiques à Mapbox</span><span class="legende" style="display:block;margin-top:2px">Modèle du téléphone, opérateur, réseau, batterie, écran et positions. Tu peux changer d'avis avec le bouton ${ic('info', 17, 'display:inline;vertical-align:-3px')} de la carte.</span></span>${inter(false, 'Envoyer mes statistiques à Mapbox')}</div>
      <div class="actions"><button>Garder le plan</button><button style="color:var(--vert-texte)">Afficher</button></div></div></div>`;
}

// La pluie de 11 h est la somme des quarts d'heure ; celle de 13 h et de 14 h se retrouve dans « Météo du trajet ».
/** Heure par heure. Un trait et « demain », à la place de l'heure, marquent le passage au lendemain. */
export const bandeHeures = (heures) => `<div class="heures">${heures.map(([h, i, t, p, v, demain]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;${demain ? 'border-left:2px solid var(--texte2)' : ''}"><span class="${demain ? 'gras' : 'libelle tnum'}" style="${demain ? 'font-size:13px;line-height:17px' : ''}">${demain ? 'demain' : h}</span>${ic(i, 26)}<span class="gras tnum">${t}°</span><span class="tnum" style="font:500 13px/17px Archivo;color:${p ? 'var(--bleu)' : 'var(--texte2)'}">${p ? `${String(p).replace('.', ',')} mm` : 'sec'}</span><span class="libelle tnum" style="display:flex;align-items:center;gap:2px">${vent(135, 13)}${v}</span></div>`).join('')}</div>`;
const HEURES = [['11 h', 'rainy', 12, 1.8, 14], ['12 h', 'partly_cloudy_day', 13, 0, 15], ['13 h', 'rainy', 14, 0.6, 15], ['14 h', 'rainy', 13, 0.9, 18], ['15 h', 'cloud', 12, 0, 21], ['16 h', 'cloud', 12, 0, 20], ['17 h', 'cloud', 11, 0, 16]];
function meteo(T) {
  const pluie = [0, 0.1, 0.4, 0.9, 0.7, 0.2, 0, 0]; const max = 1;
  const bloc = (l, v, u = '') => `<div><div class="libelle">${l}</div><div class="chiffre">${v}<span class="unite" style="font:500 14px/18px Archivo"> ${u}</span></div></div>`;
  return voileSur(T, fondRouler(T), `${teteFeuille('Météo')}
    <div style="padding:0 16px;display:flex;align-items:center;gap:14px">${ic('partly_cloudy_day', 60)}<div class="chiffre-ecran" style="flex:1">12°</div><div style="text-align:right"><div class="nom">Éclaircies</div><div class="legende">ressenti 10°</div></div></div>
    <div class="donnees" style="margin:14px 16px 0;padding:14px 0;border-top:1px solid var(--filet);display:grid;grid-template-columns:1.25fr 1fr 1fr">
      <div><div class="libelle">Vent du nord-ouest</div><div class="chiffre" style="display:flex;align-items:center;gap:6px">${vent(135, 19)}14<span class="unite" style="font:500 14px/18px Archivo">km/h</span></div></div>${bloc('Rafales', '28', 'km/h')}<div><div class="libelle">Pour toi</div><div class="chiffre">de face</div></div></div>
    <section style="margin:0 16px;padding:14px 0 0;border-top:1px solid var(--filet)"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="nom">Pluie vers 10:30</h2><span class="legende">les deux prochaines heures</span></div>
      <div style="height:74px;display:grid;grid-template-columns:repeat(8,1fr);gap:4px;align-items:end">${pluie.map((v) => `<div style="height:${v ? 8 + (v / max) * 54 : 3}px;background:${v ? 'var(--bleu)' : 'var(--filet)'}"></div>`).join('')}</div>
      <div class="libelle tnum" style="margin-top:6px;display:grid;grid-template-columns:repeat(4,1fr)"><span>10:15</span><span>10:45</span><span>11:15</span><span>11:45</span></div></section>
    <section data-defile style="margin-top:16px;border-top:1px solid var(--filet);padding:14px 0 0 16px"><h2 class="nom">Heure par heure</h2>
      <div style="margin-top:10px">${bandeHeures(HEURES)}</div></section>
    <a class="lien" style="margin:6px 0 0 16px;font-weight:500;font-size:14px">Prévisions de Météo-France, par Open-Meteo</a>`);
}
function trajet(T) {
  const etapes = [['Départ', '13:00', 0, 'cloud', 14, 135, 'de dos', 0], ['Èze', '13:17', POINTS_KM[2], 'cloud', 13, 135, 'de face', 0], ['La Turbie', '13:33', POINTS_KM[3], 'rainy', 11, 135, 'de côté', 0.6], ['Arrivée', '13:45', petite.total, 'rainy', 12, 135, 'de dos', 0.9]];
  const p = profil(petite, 358, 56, { bas: 4, haut: 10, plein: true });
  return voileSur(T, `${carte(T, 'itineraire')}${mention('left:16px;top:42px')}<div class="abs" style="left:0;right:0;top:558px;bottom:0;background:var(--bloc)"></div>`, `${teteFeuille('Météo du trajet')}
    <div style="padding:0 16px"><div class="libelle">Départ</div><div class="choix" style="margin-top:6px">${['Maintenant', '11:00', '12:00', '13:00', '14:00'].map((h) => `<button class="tnum ${h === '13:00' ? 'oui' : ''}" style="font-size:14px">${h}</button>`).join('')}</div></div>
    <p style="padding:16px 16px 0;font:700 19px/26px Archivo">11 à 14° · vent de face 15 km/h · pluie vers 13:30 (km 7)</p>
    <div style="position:relative;margin:12px 16px 0;height:58px"><svg aria-hidden="true" width="358" height="58" viewBox="0 0 358 58"><path d="${p.surface}" fill="var(--doux)"/><path d="${p.ligne}" fill="none" stroke="var(--bleu)" stroke-width="3.4" stroke-linejoin="round"/>${etapes.map(([, , m]) => { const x = Math.max(6, Math.min(352, p.x(m))); return `<circle cx="${x}" cy="${interpoleY(p.pts, x)}" r="5" fill="var(--bloc)" stroke="var(--texte)" stroke-width="3"/>`; }).join('')}</svg></div>
    <div class="filets" style="margin-top:8px">${etapes.map(([nom, h, m, i, t, v, sens, mm]) => `<div class="rang" style="padding:0 16px;height:58px;grid-template-columns:52px 1fr 30px 44px 86px;column-gap:6px"><span class="gras tnum">${h}</span><span><span class="nom" style="display:block">${nom}</span><span class="legende tnum" style="display:block;margin-top:-2px">km ${m ? kmA(BOUCLE, m) : 0}</span></span>${ic(i, 26)}<span class="nom tnum" style="text-align:right">${t}°</span><span style="text-align:right;font:500 13px/17px Archivo;color:${mm ? 'var(--bleu)' : 'var(--texte2)'}"><span style="display:block;color:var(--texte)">vent ${sens}</span>${mm ? `${String(mm).replace('.', ',')} mm` : 'sec'}</span></div>`).join('')}</div>
    <a class="lien" style="margin:2px 0 0 16px;font-weight:500;font-size:14px">Prévisions de Météo-France, par Open-Meteo</a>`);
}

export const AVANT = [
  { n: 17, nom: 'premiere-ouverture', titre: 'Première ouverture', dessine: premiere },
  { n: 18, nom: 'signal-gps', titre: 'Signal GPS', dessine: gps },
  { n: 19, nom: 'fond-de-carte', titre: 'Fond de carte', dessine: fonds },
  { n: 20, nom: 'meteo', titre: 'Météo', dessine: meteo },
  { n: 21, nom: 'meteo-du-trajet', titre: 'Météo du trajet', dessine: trajet },
  { n: 48, nom: 'rouler', titre: 'Rouler, quatre onglets', dessine: (T) => rouler(T) },
  { n: 48, nom: 'rouler-avec-itineraire', titre: 'Rouler, avec un itinéraire', dessine: (T) => rouler(T, { itineraire: BOUCLE.nom }) },
  { n: 51, nom: 'demarrage', titre: 'Écran de démarrage', themes: ['clair'], dessine: demarrage },
  { n: 52, nom: 'accord-mapbox', titre: 'Accord avant la première carte Mapbox', dessine: mapbox },
];
