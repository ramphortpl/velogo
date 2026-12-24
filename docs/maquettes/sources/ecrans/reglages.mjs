// Cartes hors ligne, réglages, confidentialité, sources et licences.
import { ic, bi, fleche, tete, page, barreRetour, inter, choix } from '../outils/pieces.mjs';

const VERSION = '1.1.148';

/** Un réglage : son nom, au besoin une ligne, et son interrupteur. */
const reglage = (nom, oui, dessous = '') => `<div class="ligne"><span class="corps"><span class="nom" style="display:block;font-weight:600">${nom}</span>${dessous ? `<span class="legende" style="display:block">${dessous}</span>` : ''}</span>${inter(oui, nom)}</div>`;
const partie = (titre, ...lignes) => `<section class="bloc suit" style="padding-bottom:4px"><h2 class="titre2" style="padding:18px 16px 6px">${titre}</h2><div class="filets">${lignes.join('')}</div></section>`;
const ouvre = (nom, dessous = '', valeur = '') => `<a class="ligne" style="padding-right:8px"><span class="corps"><span class="nom" style="display:block;font-weight:600">${nom}</span>${dessous ? `<span class="legende" style="display:block">${dessous}</span>` : ''}</span><span class="semi second">${valeur}</span>${fleche}</a>`;
const action = (nom, dessous, bouton) => `<div class="ligne"><span class="corps"><span class="nom" style="display:block;font-weight:600">${nom}</span><span class="legende" style="display:block">${dessous}</span></span>${bouton ? `<button class="bouton second" style="height:48px;padding:0 14px">${bouton}</button>` : ic('check', 24, 'color:var(--gps-bon)')}</div>`;

function reglages({ play = false } = {}) {
  const maj = `<section class="bloc" style="padding:4px 16px 18px"><h2 class="nom">VeloGo 1.2.163 est disponible</h2><p class="legende">Tu as la version ${VERSION}. L'installation te demandera ton accord.</p><button class="bouton" style="width:100%;margin-top:12px">${ic('download')}Télécharger</button></section>`;
  return page(`${barreRetour('Réglages')}${play ? '' : maj}
    ${partie('Pendant la sortie', reglage('Pause automatique', true, 'À l\'arrêt sous 3,6 km/h, reprise au-dessus de 6 km/h'), reglage('Écran toujours allumé', true), reglage('Luminosité au maximum', false), reglage('Écran guidon « plein soleil »', false, 'Noir sur blanc, sans ombres'))}
    ${partie('Cartes', ouvre('Cartes hors ligne', '2 régions, 1,3 Go'))}
    ${partie('Itinéraires et guidage', reglage('Guidage vocal', false), reglage('Vibration', true, 'À chaque consigne et hors itinéraire'), `<div style="padding:12px 16px 14px"><div class="nom" style="font-weight:600">Allure</div><div class="legende" style="margin-bottom:10px">Sert à estimer les durées</div>${choix(['Tranquille', 'Normale', 'Sportive'], 'Normale')}</div>`)}
    ${partie('Météo', reglage('Afficher la météo', true), reglage('Alerte pluie', true, 'Pendant une sortie, une demi-heure avant'))}
    ${partie('Affichage', `<div style="padding:10px 16px 14px">${choix(['Automatique', 'Clair', 'Sombre'], 'Automatique')}</div>`)}
    ${partie('Altitude et dénivelé', reglage('Recaler sur le relief IGN en ligne', true, 'À la fin d\'une sortie, sa trace part vers l\'IGN'))}
    ${partie('Mes données', ouvre('Sauvegarder mes sorties', 'Un fichier ZIP, rangé où tu veux'), ouvre('Importer des sorties', 'ZIP de VeloGo, ou GPX d\'une autre appli'))}
    ${partie("Fiabilité de l'enregistrement", action('Économie de batterie', 'Active : elle peut arrêter VeloGo, écran éteint', play ? 'Ouvrir' : 'Désactiver'), ...(play ? [ouvre('Samsung : jamais en veille', 'Ajoute VeloGo à la liste de Samsung')] : []), action('Notification', 'Autorisée'))}
    ${partie('VeloGo', ...(play
      ? [`<div class="ligne"><span class="corps"><span class="nom" style="display:block;font-weight:600">Version ${VERSION}</span><span class="legende">Les mises à jour arrivent par Google Play.</span></span></div>`]
      : [action(`Version ${VERSION}`, 'Vérifiée aujourd\'hui à 9:58', 'Vérifier'), reglage('Vérifier automatiquement', true, 'Au lancement, deux fois par jour au plus')]), ouvre('Confidentialité'), ouvre('Sources et licences'))}`, 'Moi');
}

const HORS_LIGNE = {
  la: [['Provence-Alpes-Côte d\'Azur', 'installee', 'Installée · 742 Mo'], ['Auvergne-Rhône-Alpes', 'maj', 'Mise à jour disponible (96 Mo)'], ['Corse', 'cours', '81 sur 131 Mo', 62], ['Occitanie', 'attente', 'En attente du Wi-Fi. Pour télécharger avec ton forfait, désactive « Wi-Fi uniquement » en bas de la page.']],
  reste: [['Bourgogne-Franche-Comté', 486], ['Bretagne', 437], ['Centre-Val de Loire', 372], ['Grand Est', 568], ['Hauts-de-France', 391], ['Île-de-France', 298], ['Normandie', 402], ['Nouvelle-Aquitaine', 889], ['Pays de la Loire', 421]],
};
export function ligneRegion([nom, etat, texte, part]) {
  const efface = bi('delete', `Supprimer ${nom}`);
  const bouton = { installee: efface, maj: `<span style="display:flex;align-items:center"><button class="bouton second" style="height:48px;padding:0 12px">Mettre à jour</button>${efface}</span>` }[etat] ?? bi('close', `Annuler le téléchargement de ${nom}`);
  return `<div class="ligne" style="min-height:72px;padding-right:4px"><span class="corps"><span class="nom" style="display:block">${nom}</span><span class="tnum" style="display:flex;align-items:flex-start;gap:6px;font:400 14px/19px Archivo;color:var(${etat === 'maj' || etat === 'attente' ? '--ambre-texte' : '--texte2'})">${etat === 'installee' ? ic('check', 19, 'color:var(--gps-bon)') : etat === 'attente' ? ic('wifi_off', 19) : ''}<span>${texte}</span></span>
    ${part ? `<span role="progressbar" aria-valuenow="${part}" style="display:block;height:6px;margin-top:7px;background:var(--filet)"><span style="display:block;height:6px;width:${part}%;background:var(--fonce)"></span></span>` : ''}</span>${bouton}</div>`;
}
function horsLigne() {
  return page(`${barreRetour('Cartes hors ligne')}
    <section class="bloc" style="padding:6px 16px 18px"><div style="display:flex;align-items:flex-end;justify-content:space-between"><div><h2 style="font:600 15px/20px Archivo" class="second">Place occupée</h2><div class="chiffre-ecran">1,3<span class="unite"> Go</span></div></div><div style="padding-bottom:7px" class="semi">23,1 Go libres</div></div></section>
    <section class="bloc suit">${tete('Sur ton téléphone')}<div class="filets" style="border-top:1px solid var(--filet)">${HORS_LIGNE.la.map(ligneRegion).join('')}</div></section>
    <section class="bloc suit">${tete('À télécharger')}<div class="filets" style="border-top:1px solid var(--filet)">${HORS_LIGNE.reste.map(([n, t]) => `<div class="ligne" style="padding-right:4px"><span class="corps nom" style="font-weight:600">${n}</span><span class="semi second tnum">${t} Mo</span>${bi('download', `Télécharger ${n}`)}</div>`).join('')}</div></section>
    <section class="bloc suit" style="padding-bottom:8px">${tete('Téléchargements')}<div class="filets" style="border-top:1px solid var(--filet)">${reglage('Wi-Fi uniquement', true)}
      <div style="padding:12px 16px 14px"><div class="nom" style="margin-bottom:10px;font-weight:600">Ranger les prochaines cartes</div>${choix(['Téléphone', 'Carte SD'], 'Téléphone')}</div>
      <div class="ligne"><span class="corps legende">Données OpenStreetMap du 4 décembre 2026</span><button class="lien">Actualiser la liste</button></div></div></section>`, 'Moi');
}

const titre3 = (t) => `<h2 class="nom" style="padding-top:20px">${t}</h2>`; const para = (t) => `<p style="padding-top:5px;font:400 16px/24px Archivo">${t}</p>`;
const puces = (l) => `<ul style="margin:5px 0 0;padding-left:20px;font:400 16px/24px Archivo">${l.map((x) => `<li style="margin-top:3px">${x}</li>`).join('')}</ul>`;
function confidentialite() {
  return page(`${barreRetour('Confidentialité')}<section class="bloc" style="padding:0 16px 26px">
    ${para('VeloGo marche sans compte, sans publicité et sans suivi.')}
    ${titre3('Ce qui reste sur ton téléphone')}${para('Tes sorties, tes itinéraires, tes segments, tes réglages et tes cartes.')}
    ${titre3('Ta position')}${para('Elle est lue quand VeloGo est à l\'écran, ou pendant une sortie que tu as démarrée, avec une notification. Tu peux la retirer à tout moment.')}
    ${titre3('Ce qui sort, et vers qui')}${puces(['<b>Cartes</b> (OpenFreeMap, Mapterhorn, IGN, CyclOSM) : la zone affichée. Rien avec une carte hors ligne.', '<b>Recherche d\'adresse</b> (IGN) : le texte tapé, le centre de la carte et les points que tu poses.', '<b>Météo</b> (Open-Meteo) : ta position et quelques points de l\'itinéraire, à un kilomètre près.', '<b>Altitude</b> (IGN) : la trace de ta sortie, quand tu la termines.', '<b>Mapbox</b>, si tu choisis ses cartes : ton adresse IP, la zone affichée et un numéro tiré au hasard.'])}
    ${titre3('Supprimer')}${para('Supprimer une sortie efface sa trace, ses records et ses passages. Désinstaller VeloGo efface tout.')}
    </section>`, 'Moi');
}
const SOURCES = [
  ['Cartes', [['OpenStreetMap', '© ses contributeurs, licence ODbL'], ['OpenFreeMap et OpenMapTiles', 'Fond « Plan », CC BY 4.0'], ['CyclOSM', 'Serveurs d\'OpenStreetMap France, BSD'], ['IGN', 'Plan, photos, adresses et altitudes, Licence Ouverte 2.0'], ['Mapterhorn', 'Relief, d\'après l\'IGN, Licence Ouverte 2.0'], ['Protomaps', 'Cartes hors ligne, BSD et ODbL'], ['Mapbox', 'Ses propres conditions']]],
  ['Itinéraires et météo', [['BRouter', 'Calcul des itinéraires, MIT'], ['Open-Meteo', 'Prévisions de Météo-France, CC BY 4.0']]],
  ['Logiciels', [['Kotlin et ses bibliothèques', 'Apache 2.0'], ['Jetpack : Compose, Navigation, Room', 'Apache 2.0'], ['OkHttp', 'Apache 2.0'], ['MapLibre Native', 'BSD'], ['Mapbox Maps SDK', 'Ses propres conditions']]],
  ['Lettres et icônes', [['Archivo', 'La police, OFL 1.1'], ['Material Symbols', 'Les icônes, Apache 2.0']]],
];
function sources() {
  return page(`${barreRetour('Sources et licences')}
    <section class="bloc" style="padding:4px 16px 20px"><h2 class="nom" style="display:flex;align-items:center;gap:8px">${ic('warning-plein', 24, 'color:var(--ambre-texte)')}Sur la route</h2><p style="padding-top:6px;font:400 16px/24px Archivo">Les cartes et les itinéraires d'OpenStreetMap peuvent être incomplets ou dépassés. Sur place, la signalisation et le code de la route font foi. Ne manipule pas ton téléphone en roulant.</p></section>
    ${SOURCES.map(([t, l]) => `<section class="bloc suit" style="padding-bottom:4px">${tete(t)}<div class="filets" style="border-top:1px solid var(--filet)">${l.map(([n, d]) => `<a class="ligne" style="padding-right:12px"><span class="corps"><span class="nom" style="display:block;font-weight:600">${n}</span><span class="legende">${d}</span></span>${ic('open_in_new', 22, 'color:var(--texte2)')}</a>`).join('')}</div></section>`).join('')}`, 'Moi');
}

export const REGLAGES = [
  { n: 29, nom: 'cartes-hors-ligne', titre: 'Cartes hors ligne', dessine: horsLigne },
  { n: 38, nom: 'reglages', titre: 'Réglages, version GitHub', dessine: () => reglages() },
  { n: 38, nom: 'reglages-google-play', titre: 'Réglages, version Google Play, sur un Samsung', dessine: () => reglages({ play: true }) },
  { n: 39, nom: 'confidentialite', titre: 'Confidentialité', dessine: confidentialite },
  { n: 39, nom: 'sources-et-licences', titre: 'Sources et licences', dessine: sources },
];
