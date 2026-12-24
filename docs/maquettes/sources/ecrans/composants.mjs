// La page qui montre tout : couleurs, lettres, boutons, champs, lignes, états. En plein soleil, ce qui sert en roulant.
import fs from 'node:fs';
import { ic, bi, lien, onglets, inter, choix, numero, position, boussole, pastilleGps, pastilleMeteo, mention, boutonsCarte, bordProfil, hautSelle, sousCases, SANS_GPS, commandes } from '../outils/pieces.mjs';
import { BOUCLE, CORNICHE, kmA } from '../outils/exemples.mjs';
import { GUIDAGE } from '../cartes.mjs';
import { tuile, manoeuvre, alerte, RESTANT } from './route.mjs';
import { ligneSortie, DECEMBRE, ligneSegment, SEGMENTS, record } from './sorties.mjs';
import { ligneRegion } from './reglages.mjs';
import { feuilleMenu, option } from './planches.mjs';

/** Les couleurs lues dans style.css : la page ne peut pas en montrer d'autres. */
export function couleurs(theme) {
  const css = fs.readFileSync(new URL('../outils/style.css', import.meta.url), 'utf8');
  const bloc = css.match(new RegExp(`\\[data-theme='${theme}'\\] \\{([^}]*)\\}`))[1];
  return Object.fromEntries([...bloc.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const NUANCES = [['Fond', 'fond'], ['Bloc', 'bloc'], ['Posé sur la carte', 'pose'], ['Fond doux', 'doux'], ['Filet', 'filet'], ['Texte', 'texte'], ['Texte second', 'texte2'], ['Vert vif', 'vif'], ['Vert foncé', 'fonce'], ['Rose, la route', 'rose'], ['Rose du bouton', 'terminer'], ['Bleu, à suivre', 'bleu'], ['Partie faite', 'fait'], ['Jaune, le maillot', 'jaune'], ['Ambre, aplat', 'ambre'], ['Ambre, texte', 'ambre-texte'], ['Rouge, l\'erreur', 'rouge'], ['Rouge, le nord', 'nord']];
const NUANCES_SOLEIL = [['Fond', 'bloc'], ['Texte et bords', 'texte'], ['Rose, la route', 'rose'], ['Rose du bouton', 'terminer'], ['Bleu, à suivre', 'bleu'], ['Partie faite', 'fait'], ['Alerte, fond', 'ambre'], ['Alerte, texte', 'sur-ambre']];
const km = (texte) => `${texte}<span class="unite"> km</span>`;
const LETTRES = [
  ['chiffre-ecran', km('38,9'), 'Chiffre d\'un écran, 64'], ['chiffre-panneau', km(BOUCLE.km), 'Chiffre d\'un panneau, 50'], ['chiffre-carte', km(CORNICHE.km), 'Distance d\'une sortie, 42'],
  ['titre', 'Itinéraires', 'Titre d\'un onglet, 28 élargi'], ['titre-sortie', CORNICHE.nom, 'Titre d\'une sortie, 27'], ['titre titre-retour', 'Mes itinéraires', 'Titre d\'une page, à côté du retour, 24 élargi'],
  ['titre2', 'Profil', 'Titre de partie, 21'], ['chiffre-detail', CORNICHE.enSelle, 'Chiffre du détail, 23'], ['chiffre', `${CORNICHE.montee} m`, 'Chiffre secondaire, 19'],
  ['nom', 'Provence-Alpes-Côte d\'Azur', 'Nom, 16'], ['texte', 'Le GPS cherche ses satellites.', 'Texte, 15 et 16'], ['legende', 'Hier à 9:12', 'Légende, 14'],
];
/** Ce que chaque fond écrit : un appui ouvre la page de ses droits. */
const MENTIONS = [['Plan', undefined], ['CyclOSM', '© OpenStreetMap, CyclOSM'], ['Plan IGN, photos', '© IGN'], ['Vélo hors ligne', 'Protomaps © OpenStreetMap, IGN']];

const partie = (titre, corps) => `<section style="background:var(--bloc);color:var(--texte)"><h2 class="titre2" style="padding:18px 16px 12px">${titre}</h2>${corps}</section>`;
const dedans = (corps) => `<div style="padding:0 16px 18px">${corps}</div>`;
const pastille = (texte, etat, note) => `<div style="display:flex;align-items:center;justify-content:space-between;height:60px"><div style="position:relative;height:48px;min-width:170px">${pastilleGps(texte, etat, 'left:0;top:0')}</div><span class="legende" style="width:176px">${note}</span></div>`;
const bandeau = (note, corps, classe = '') => `<div><p class="legende" style="padding:0 16px 5px">${note}</p><div class="guide ${classe}" style="padding-top:14px">${corps}</div></div>`;

function composants(T) {
  const c = couleurs(T.nom); const soleil = T.nom === 'soleil'; const fondCarte = { clair: '#DDE3DF', sombre: '#12241E', soleil: '#FFFFFF' }[T.nom];
  const teintes = partie('Couleurs', dedans(`<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px 14px">${(soleil ? NUANCES_SOLEIL : NUANCES).map(([n, k]) => `<div style="display:flex;align-items:center;gap:10px"><span ${k === 'jaune' ? 'data-jaune' : ''} style="flex:none;width:44px;height:44px;background:${c[k]};box-shadow:inset 0 0 0 1px var(--filet)"></span><span><span class="semi" style="display:block">${n}</span><span class="libelle tnum">${c[k]}</span></span></div>`).join('')}</div>`));
  const lettres = partie('Lettres', dedans(LETTRES.map(([k, t, n]) => `<div style="padding:6px 0"><div class="${k}">${t}</div><div class="libelle">${n}</div></div>`).join('')));
  const gps = partie('Pastille du GPS', dedans([['GPS ±8 m', 'bon', 'Tout va bien'], ['GPS ±22 m', 'moyen', 'Au-delà de 15 m'], ['GPS ±48 m', 'mauvais', 'Au-delà de 35 m, plus rien ne s\'enregistre'], ['Recherche GPS', 'moyen', 'Position approchée affichée'], ['Recherche GPS', 'mauvais', 'Aucune position'], ['Approximatif', 'moyen', 'Position exacte non permise'], ['GPS coupé', 'mauvais', 'Localisation éteinte'], ['Pas de GPS', 'mauvais', 'Appareil sans puce']].map((x) => pastille(...x)).join('')));
  const surCarte = partie('Posé sur une carte', `<div style="position:relative;height:412px;background:${fondCarte}">${pastilleMeteo('left:16px;top:16px')}<div class="pose" style="right:16px;top:16px">${boussole(-24, 56)}</div>${boutonsCarte(['tout', 'fond', 'nord', 'marche', 'centre'], 'right:16px;top:96px', { t: 28, zone: 60 })}
    ${numero([44, 120], '1')}${numero([100, 120], '2', { choisi: true })}${position([54, 204], { precision: 32 })}${position([150, 204], { sens: 0, precision: 0, t: 1.25 })}
    <button class="pose" style="left:16px;top:262px;width:236px;height:60px;justify-content:center;gap:8px;font:800 20px/25px Archivo">${ic('my_location', 28)}Recentrer</button><p class="abs" style="left:16px;top:330px;width:236px;font:500 14px/19px Archivo">Ce grand bouton vient quand on a déplacé la carte, en roulant.</p></div>`);
  const sources = partie('Mention des sources', `<div style="position:relative;height:${MENTIONS.length * 48 + 8}px;background:${fondCarte}">${MENTIONS.map(([fond, texte], i) => `<span class="abs semi" style="right:16px;top:${i * 48 + 8}px">${fond}</span>${mention(`left:16px;top:${i * 48 + 11}px`, { texte })}`).join('')}</div>
    <div style="position:relative;height:104px;margin-top:10px;background:${fondCarte}"><span class="abs semi" style="right:16px;top:8px">Mapbox</span><span class="abs" style="left:16px;top:8px;padding:3px 10px;border:1.5px dashed currentColor;font:600 14px/19px Archivo">logo Mapbox</span><div class="abs" style="left:4px;top:42px;display:flex;align-items:center">${bi('info', 'Informations et statistiques Mapbox', 24)}<span style="font:500 11px/14px Archivo">© Mapbox © OpenStreetMap Improve this map</span></div></div>
    <p class="legende" style="padding:10px 16px 18px">Le kit de Mapbox dessine lui-même son logo, son bouton et sa mention : rien ne les couvre.</p>`);
  const bandeaux = partie('Bandeau de guidage', `<div style="display:grid;gap:16px;padding-bottom:18px">
    ${bandeau('Un virage', manoeuvre('turn_left', '60', 'm', 'À gauche · Rue de la Gare', RESTANT))}
    ${bandeau('Deux virages de suite : pas de nom de rue', manoeuvre('turn_left', '60', 'm', 'À gauche, puis à droite', RESTANT))}
    ${bandeau('Un giratoire', manoeuvre('roundabout_right', '300', 'm', '2e sortie · Boulevard de la Moyenne Corniche', RESTANT))}
    ${bandeau('Rien avant longtemps', manoeuvre('straight', '3,2', 'km', 'Tout droit', RESTANT))}
    ${bandeau('Un fichier GPX, sans consigne de virage', manoeuvre('route', kmA(BOUCLE, BOUCLE.t.total - GUIDAGE.position), 'km', "Suis le tracé jusqu'à l'arrivée", '<span>13 min</span><span style="margin-left:auto">arrivée à 10:09</span>'))}
    ${bandeau('Hors itinéraire', alerte('Hors itinéraire', 'Rejoins le tracé (à 60 m)', 'Je recalcule si tu continues'), 'alerte')}
    ${bandeau('Le temps du calcul', alerte('Hors itinéraire', 'Rejoins le tracé (à 90 m)', "Calcul d'un nouvel itinéraire…"), 'alerte')}
    ${bandeau('Un itinéraire enregistré ou un fichier GPX', alerte('Hors itinéraire', 'Rejoins le tracé (à 90 m)', 'Je ne recalcule pas cet itinéraire'), 'alerte')}</div>`);
  const enSelle = partie('En selle', `<div class="selle" style="position:relative;height:${soleil ? 246 : 238}px">${hautSelle({ style: 'top:4px' })}<div class="tuiles" style="top:${soleil ? 92 : 78}px">${tuile('Pente', '4,4', '%', 'monte')}${tuile('Pente', '−6,1', '%', 'descend')}${tuile('Pente', '1,2', '%')}${tuile('Moyenne', '21,9', 'km/h')}${tuile('Max', '49,0')}${tuile('Vent', '14', 'km/h')}</div></div>
    <div class="selle" style="padding:8px 0">${sousCases({ style: 'position:static' })}${sousCases({ alerte: SANS_GPS, style: 'position:static' })}</div>
    <div class="selle" style="position:relative;height:112px">${commandes({ bas: 10 })}</div><div class="selle repos" style="position:relative;height:112px">${commandes({ bas: 10, reprendre: true })}</div>`);
  const cadre = (...cols) => `<div style="width:${cols.length * 390 + (cols.length - 1) * 16 + 32}px;padding:16px;background:${soleil ? '#B8BEBB' : 'var(--fond)'};font-family:Archivo;color:var(--texte);display:flex;gap:16px;align-items:flex-start">${cols.map((x) => `<div style="width:390px;display:grid;gap:10px">${x.join('')}</div>`).join('')}</div>`;
  if (soleil) return cadre([teintes, gps, sources], [bandeaux], [enSelle, surCarte]);
  const boutons = partie('Boutons', dedans(`<div style="display:grid;gap:10px"><button class="bouton grand">Démarrer</button><button class="bouton">Démarrer le guidage</button><button class="bouton second">${ic('my_location')}Partir de ma position</button><button class="bouton efface">${ic('delete')}Supprimer</button><button class="bouton simple">Envoyer plutôt le fichier GPX</button><div style="display:flex;gap:10px;align-items:center"><button class="bouton carre" aria-label="Enregistrer l'itinéraire">${ic('bookmark', 27)}</button><button class="lien">Actualiser la liste</button></div>
    <div style="margin-top:4px"><button class="bouton" style="width:100%" disabled>Démarrer le guidage</button><p class="legende" style="margin-top:5px">Éteint : l'écran dit ce qui manque, ici « Calcul de l'itinéraire… »</p></div></div>`));
  const champs = partie('Choisir et écrire', dedans(`<div style="display:grid;gap:14px">${choix(['Tranquille', 'Normale', 'Sportive'], 'Normale')}<div style="min-height:48px;display:flex;align-items:center;gap:16px">${inter(true, 'Allumé')}${inter(false, 'Éteint')}<span class="legende">Allumé, éteint</span></div><div class="champ"><span class="libelle">Titre</span><span class="valeur">${BOUCLE.nom}</span></div><div class="champ actif"><span class="libelle">Titre</span><span class="valeur">Dimanche 9 h</span></div><div><div class="champ" style="border:2.5px solid var(--rouge);padding:7px 13px 9px"><span class="libelle">Nom</span><span class="valeur">&nbsp;</span></div><p style="margin-top:5px;font:500 14px/19px Archivo;color:var(--rouge)">Il faut un nom.</p></div></div>`));
  const feuille = partie('Feuille, depuis le bas', `<div style="padding-top:26px;background:${fondCarte}">${feuilleMenu('Vélo', option('Vélo de route', false), option('VTC · Gravel', true), option('VTT', false))}</div>`);
  const lignes = partie('Lignes', `<div class="filets" style="border-top:1px solid var(--filet)">${ligneSortie(DECEMBRE[0])}${ligneSegment(SEGMENTS[0])}${record('timer-plein', 'Ton meilleur temps sur 20 km', 'Tu gagnes 1:38', '42:14')}${lien('Mes sorties', '214', { icone: 'history' })}${ligneRegion(['Corse', 'cours', '81 sur 131 Mo', 62])}</div>`);
  const messages = partie('Messages', dedans(`<div class="bref"><span style="flex:1">Tracé effacé.</span><button>Annuler</button></div><div class="fenetre" style="margin-top:18px;box-shadow:var(--ombre);background:var(--${T.nom === 'sombre' ? 'pose' : 'bloc'})"><h3 class="titre2">Supprimer ce segment ?</h3><p style="margin-top:8px;font:400 16px/23px Archivo">Tes sorties ne sont pas touchées.</p><div class="actions"><button>Garder</button><button style="color:var(--rouge)">Supprimer</button></div></div>`));
  const signature = partie('La signature', `<div style="position:relative;height:128px;background:${fondCarte}">${bordProfil(CORNICHE.t)}</div><div style="position:relative;height:128px;background:${fondCarte}">${bordProfil(BOUCLE.t, { couleur: 'var(--bleu)' })}</div><p class="legende" style="padding:10px 16px 18px">Rose : la route faite. Bleu : la route à suivre.</p>`);
  const barre = partie('Barre du bas', onglets('Accueil', false));
  return cadre([teintes, lettres, signature], [boutons, champs, feuille, messages, lignes], [bandeaux, barre], [enSelle, surCarte, sources, gps]);
}
export const COMPOSANTS = [{ n: 47, nom: 'composants', titre: 'Les composants', themes: ['clair', 'sombre', 'soleil'], planche: true, dpr: 1.5, dessine: composants }];
