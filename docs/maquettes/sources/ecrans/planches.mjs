// Les planches : écrans vides, messages et erreurs, menus et confirmations.
import { ic, bi, barreRetour, onglets, inter } from '../outils/pieces.mjs';
import { BOUCLE, CORNICHE, EN_ROUTE } from '../outils/exemples.mjs';
import { barres, montagnesVides } from './sorties.mjs';
import { bandeHeures } from './avant.mjs';

const vue = (contenu, note) => `<div class="vue"><div>${contenu}</div><div class="note">${note}</div></div>`;
const colonnes = (...c) => `<div class="planche" style="flex-wrap:nowrap;align-items:flex-start">${c.map((x) => `<div style="width:390px;display:flex;flex-direction:column;gap:22px">${x.join('')}</div>`).join('')}</div>`;
const groupe = (t) => `<h2 class="note" style="font:800 21px/26px Archivo;margin-bottom:-6px">${t}</h2>`;

/** Une route plate et grise : la même place que la vraie, sans rien inventer. */
const routeVide = '<svg aria-hidden="true" width="390" height="56" viewBox="0 0 390 56"><path d="M0 46C60 46 90 40 130 34S190 14 220 16S290 42 330 44S380 40 390 40" fill="none" stroke="var(--fait)" stroke-width="3.4" stroke-dasharray="2 9" stroke-linecap="round"/></svg>';
const vide = (titre, texte, bouton) => `<div style="padding:26px 0 30px;background:var(--bloc)">${routeVide}<div style="padding:20px 32px 0;text-align:center"><h2 class="titre2">${titre}</h2>${texte ? `<p style="margin-top:6px;font:400 16px/23px Archivo" class="second">${texte}</p>` : ''}${bouton ? `<button class="bouton" style="width:100%;margin-top:20px">${bouton}</button>` : ''}</div></div>`;
const ecran = (corps, onglet) => `<div class="ecran plein" style="background:var(--fond)">${corps}${onglets(onglet)}</div>`;
function vides() {
  const accueil = ecran(`<div class="barre"><div style="display:flex;align-items:center;gap:12px"><img src="/logo-288.webp" alt="VeloGo" width="42" height="42"><h1 class="titre">Accueil</h1></div></div>
    <section style="padding:6px 16px 20px;background:var(--bloc)"><h2 style="font:600 15px/20px Archivo" class="second">Cette semaine</h2><div class="chiffre-ecran">0<span class="unite"> km</span></div>${barres([0, 0, 0, 0, 0, 0, 0], ['L', 'M', 'M', 'J', 'V', 'S', 'D'], { h: 30, actif: 3, chiffres: true, max: 1 })}</section>
    <div class="suit">${vide('Aucune sortie pour l\'instant', 'La première s\'affichera ici, avec sa carte et son profil.', 'Rouler')}</div>`, 'Accueil');
  const moi = ecran(`<div style="position:relative;height:214px">${montagnesVides()}<h1 class="titre abs" style="left:16px;top:47px;color:var(--sur-ciel)">Moi</h1><div class="abs" style="right:6px;top:40px;color:var(--sur-ciel)">${bi('settings', 'Réglages')}</div></div>
    <section class="bloc" style="padding:18px 16px 20px"><h2 style="font:600 15px/20px Archivo" class="second">En 2026</h2><div class="chiffre-ecran">0<span class="unite"> km</span></div><p class="second" style="font:500 15px/21px Archivo">Tes kilomètres, tes records et tes segments viendront avec ta première sortie.</p></section>
    <section class="bloc suit filets"><a class="ligne">${ic('upload_file')}<span class="corps"><span class="nom" style="display:block">Importer des sorties</span><span class="legende">ZIP de VeloGo, ou GPX d'une autre appli</span></span></a><a class="ligne">${ic('route')}<span class="corps nom">Créer un itinéraire</span></a></section>`, 'Moi');
  const simple = (titre, onglet, ...x) => ecran(`${barreRetour(titre)}${vide(...x)}`, onglet);
  return `<div class="planche" style="width:1282px">
    ${vue(accueil, 'Accueil, avant la première sortie')}${vue(moi, '« Moi », avant la première sortie')}${vue(simple('Mes itinéraires', 'Itinéraires', 'Aucun itinéraire enregistré', '', 'Créer un itinéraire'), 'Mes itinéraires')}
    ${vue(simple('Mes sorties', 'Moi', 'Aucune sortie', 'Démarre une sortie, ou importe celles d\'une autre appli.', 'Importer des sorties'), 'Mes sorties')}${vue(simple('Mes segments', 'Moi', 'Aucun segment', 'Un segment est un bout de route que tu choisis. Ouvre une sortie, puis « Créer un segment… » dans son menu.', ''), 'Mes segments')}${vue(simple('Statistiques', 'Moi', 'Rien à compter encore', 'Il faut au moins une sortie.', 'Rouler'), 'Statistiques')}</div>`;
}

const bref = (texte, action) => `<div class="bref"><span style="flex:1">${texte}</span>${action ? `<button>${action}</button>` : ''}</div>`;
const fenetre = (titre, texte, actions, { champ = '', danger = false } = {}) => `<div class="fenetre"><h3 class="titre2">${titre}</h3>${texte ? `<p style="margin-top:8px;font:400 16px/23px Archivo">${texte}</p>` : ''}${champ}<div class="actions">${actions.map((a, i) => `<button${i === actions.length - 1 ? ` style="color:var(${danger ? '--rouge' : '--vert-texte'})"` : ''}>${a}</button>`).join('')}</div></div>`;
/** Un message dans une feuille ou un panneau : l'icône, la phrase, le bouton qui répare. */
const encart = (icone, texte, bouton, { ton = '--texte', second = '', efface = false } = {}) => `<div style="padding:16px;background:var(--bloc)"><div style="display:flex;gap:12px;align-items:flex-start">${ic(icone, 24, `color:var(${ton});margin-top:-1px`)}<div style="flex:1"><div style="font:600 16px/22px Archivo">${texte}</div>${second ? `<div class="legende" style="margin-top:2px">${second}</div>` : ''}</div></div>${bouton ? `<button class="bouton ${efface ? 'efface' : 'second'}" style="width:100%;margin-top:14px">${bouton}</button>` : ''}</div>`;
/** La nuit d'une sortie tardive : « demain » prend la place de minuit. */
const NUIT = [['22 h', 'cloud', 8, 0, 9], ['23 h', 'rainy', 8, 0.3, 11], ['0 h', 'rainy', 7, 0.5, 12, true], ['1 h', 'cloud', 7, 0, 10], ['2 h', 'cloud', 6, 0, 9]];
function messages() {
  const A = '--ambre-texte'; const R = '--rouge';
  return colonnes([groupe('Messages brefs'),
    vue(bref('Maintiens « Terminer » appuyé pour arrêter la sortie.'), 'Un appui trop court sur « Terminer »'),
    vue(bref('Sortie trop courte : elle n\'a pas été enregistrée.'), 'Moins de 5 points ou de 50 m'),
    vue(bref('Tracé effacé.', 'Annuler'), 'Après « Tout effacer »'),
    vue(bref('60 points au plus dans un itinéraire.'), 'Au soixante et unième point'),
    vue(bref('Mapbox refuse sa carte. Retour au plan.'), 'Mapbox ne répond plus, ou s\'est arrêté deux fois'),
    vue(bref('12 sorties ajoutées, 3 déjà présentes, 1 illisible.'), 'Après « Importer des sorties »'),
    vue(bref('VeloGo est à jour.'), 'Après « Vérifier »'),
    groupe('Dans les cartes hors ligne'),
    vue(encart('download', 'La carte hors ligne est prête', 'Utiliser la carte hors ligne'), 'Après le premier téléchargement'),
    vue(encart('cloud_off', 'Pas de réseau. Le téléchargement reprendra tout seul.', '', { ton: A }), 'Coupure pendant un téléchargement'),
    vue(encart('public', 'En itinérance. Le téléchargement attend un autre réseau.', '', { ton: A }), 'À l\'étranger'),
    vue(encart('sd_card', 'Pas assez de place : il manque 180 Mo.', 'Ranger sur la carte SD', { ton: R }), 'Téléphone plein'),
    groupe('Dans « Signal GPS »'),
    vue(encart('location_on', 'Seule ta position approximative est permise.', 'Autoriser la position exacte', { ton: A }), 'Pastille « Approximatif »'),
    groupe('Sous le profil d\'une sortie'),
    vue(encart('elevation', 'Altitude recalée sur le relief IGN'), 'Avec le réseau'),
    vue(encart('elevation', 'Altitude issue du relief hors ligne'), 'Sans réseau, avec la carte de la région'),
    vue(encart('elevation', 'Altitude mesurée au GPS seul : dénivelé approximatif', '', { ton: A }), 'Sans réseau ni carte')],
  [groupe('Fenêtres'),
    vue(fenetre('Sortie interrompue', `Le téléphone s'est arrêté à ${EN_ROUTE.heure}, après ${EN_ROUTE.km} km. Rien n'est perdu.`, ['Terminer', 'Reprendre']), 'À l\'ouverture, après un arrêt brutal'),
    vue(fenetre('Position nécessaire', 'Sans ta position, VeloGo ne peut pas enregistrer ta sortie.', ['Plus tard', 'Ouvrir les réglages']), 'Position refusée'),
    vue(fenetre('Localisation désactivée', 'La localisation du téléphone est coupée.', ['Plus tard', 'Activer']), 'Avant « Démarrer »'),
    vue(fenetre('GPS coupé', 'Le mode économie d\'énergie semble couper le GPS. Ta trace peut avoir des trous.', ['Réglages', 'Démarrer quand même']), 'Jamais bloquant : la détection peut se tromper'),
    vue(fenetre('Pas de GPS', 'Cet appareil n\'a pas de GPS. Il peut préparer un itinéraire, pas enregistrer une sortie.', ['Compris']), 'Certaines tablettes'),
    vue(fenetre('Enregistrer écran éteint', 'L\'économie de batterie peut arrêter VeloGo quand l\'écran s\'éteint.', ['Plus tard', 'Désactiver']), 'Avant la première sortie'),
    vue(fenetre('Garder la sortie sous les yeux', 'Une notification montre la distance et permet la pause, écran verrouillé.', ['Plus tard', 'Autoriser']), 'Android 13 et plus'),
    vue(fenetre('Enregistrer aussi la sortie ?', 'Sans enregistrement, le guidage s\'arrête dès que VeloGo n\'est plus à l\'écran.', ['Guidage seul', 'Enregistrer']), 'Après « Démarrer le guidage »')],
  [groupe('Dans « Itinéraires »'),
    vue(encart('download', 'Il manque la carte hors ligne de cette zone.', 'Cartes hors ligne', { ton: A, second: 'VeloGo s\'en sert pour calculer le tracé.' }), 'Point posé hors des régions téléchargées'),
    vue(encart('merge', 'Repasse par le départ après 29 km, puis continue 11 km.', 'Arrêter au départ', { ton: A }), 'Un tracé de 40 km qui cache une boucle de 29 km'),
    vue(encart('touch_app', 'Touche l\'endroit par où passer.', 'Annuler'), 'Après un appui sur le tracé'),
    vue(encart('near_me', 'Tracer un itinéraire jusqu\'ici, depuis ta position ?', 'Aller ici', { second: 'Avenue du 3 Septembre, Cap-d\'Ail' }), 'Appui long sur la carte de « Rouler »'),
    vue(encart('cloud_off', 'Pas de réseau : la recherche attend.', 'Réessayer', { ton: A }), 'Chercher un lieu sans réseau'),
    vue(encart('search', 'Aucun lieu trouvé pour « fort zinzin ».', '', { second: 'La recherche ne couvre que la France.' }), 'Recherche sans résultat'),
    vue(encart('error', 'Pas de route pour ce vélo jusqu\'à ce point.', 'Annuler le dernier point', { ton: R }), 'Calcul impossible'),
    vue(encart('error', 'Cet itinéraire ne se lit plus.', 'Supprimer', { ton: R, efface: true }), 'Fichier abîmé dans « Mes itinéraires »'),
    groupe('Météo'),
    vue(encart('history', 'Sans réseau : prévisions de 9:40.', '', { ton: A }), 'Tant qu\'elles couvrent l\'heure qu\'il est'),
    vue(encart('cloud_off', 'La météo a besoin du réseau.', 'Réessayer', { ton: A }), 'Aucune prévision gardée'),
    vue(encart('rainy', 'Sur la suite du trajet', '', { second: '9 à 12° · vent de face 14 km/h · pluie vers 10:05 (km 10)' }), 'Feuille « Météo », pendant un guidage'),
    vue(`<div data-defile style="overflow:hidden;padding:14px 16px;background:var(--bloc)">${bandeHeures(NUIT)}</div>`, '« Heure par heure », au passage de minuit')]);
}

const ligneMenu = (icone, nom, { rouge = false, droite = '' } = {}) => `<button style="width:100%;height:56px;padding:0 16px;display:flex;align-items:center;gap:16px;font:600 16px/21px Archivo;${rouge ? 'color:var(--rouge)' : ''}">${ic(icone)}<span style="flex:1">${nom}</span>${droite}</button>`;
export const feuilleMenu = (titre, ...lignes) => `<div style="position:relative;background:var(--bloc);border-radius:8px 8px 0 0;padding-bottom:10px"><div style="padding:10px 0 4px"><div class="poignee"></div></div>${titre ? `<div class="legende" style="padding:4px 16px 6px">${titre}</div>` : ''}${lignes.join('')}</div>`;
export const option = (nom, oui, dessous = '') => `<button role="radio" aria-checked="${oui}" style="width:100%;min-height:56px;padding:8px 16px;display:flex;align-items:center;gap:14px;${oui ? 'background:var(--doux)' : ''}"><span style="flex:1"><span class="nom" style="display:block">${nom}</span>${dessous ? `<span class="legende">${dessous}</span>` : ''}</span>${oui ? ic('check', 26) : ''}</button>`;
function menus() {
  const champ = '<div class="champ actif" style="margin-top:14px"><span class="libelle">Nom</span><span class="valeur">Sortie du matin</span></div>';
  return colonnes([groupe('Menus'),
    vue(feuilleMenu('', ligneMenu('my_location', 'Partir de ma position'), ligneMenu('swap_vert', 'Inverser le sens'), ligneMenu('restart_alt', 'Tout effacer'), ligneMenu('ios_share', 'Partager l\'itinéraire'), ligneMenu('volume_up', 'Guidage vocal', { droite: inter(false, 'Guidage vocal') }), ligneMenu('bookmark', 'Mes itinéraires'), ligneMenu('upload_file', 'Importer un fichier GPX')), 'Menu de « Itinéraires »'),
    vue(feuilleMenu(`${CORNICHE.nom}, ${CORNICHE.km} km`, ligneMenu('ios_share', 'Partager la trace GPX'), ligneMenu('edit', 'Renommer'), ligneMenu('landscape', 'Créer un segment…'), ligneMenu('save', 'Enregistrer le GPX…'), ligneMenu('delete', 'Supprimer', { rouge: true })), 'Menu d\'une sortie'),
    vue(feuilleMenu(`${BOUCLE.nom}, ${BOUCLE.km} km`, ligneMenu('ios_share', 'Partager'), ligneMenu('edit', 'Renommer'), ligneMenu('delete', 'Supprimer', { rouge: true })), 'Menu d\'un itinéraire enregistré'),
    vue(feuilleMenu('Côte de 5,8 km', ligneMenu('edit', 'Renommer'), ligneMenu('delete', 'Supprimer', { rouge: true })), 'Menu d\'un segment'),
    groupe('Le nom d\'un point touché'),
    vue(`<div class="filets" style="background:var(--bloc)">${['Départ · Avenue Prince Rainier III de Monaco', 'Étape 2 · Point sur la carte', 'Arrivée · Place Detras'].map((x) => `<div class="nom" style="padding:14px 16px">${x}</div>`).join('')}</div>`, '« Point sur la carte », le temps de trouver l\'adresse')],
  [groupe('Choix'),
    vue(feuilleMenu('Vélo', option('Vélo de route', false), option('VTC · Gravel', true), option('VTT', false)), 'Le vélo'),
    vue(feuilleMenu('Préférence', option('Le plus sûr', true), option('Le plus rapide', false), option('Peu de dénivelé', false)), 'La préférence'),
    vue(feuilleMenu('Tracé', option('Simple', false), option('Boucle', true)), 'Le tracé'),
    vue(feuilleMenu('Itinéraire', option('Aucun', true), option(BOUCLE.nom, false, `${BOUCLE.km} km · ${BOUCLE.montee} m`), option('La Grande Corniche', false, `${CORNICHE.km} km · ${CORNICHE.montee} m`), ligneMenu('add', 'Créer un itinéraire')), 'Dans « Rouler », avant de partir')],
  [groupe('Confirmations'),
    vue(fenetre('Supprimer cette sortie ?', 'Sa trace, ses records et ses passages seront effacés.', ['Garder', 'Supprimer'], { danger: true }), 'Une sortie'),
    vue(fenetre('Supprimer cet itinéraire ?', `${BOUCLE.nom}, ${BOUCLE.km} km.`, ['Garder', 'Supprimer'], { danger: true }), 'Un itinéraire'),
    vue(fenetre('Supprimer ce segment ?', 'Tes sorties ne sont pas touchées.', ['Garder', 'Supprimer'], { danger: true }), 'Un segment'),
    vue(fenetre('Supprimer cette carte ?', 'Provence-Alpes-Côte d\'Azur, 742 Mo. Tu pourras la reprendre.', ['Garder', 'Supprimer'], { danger: true }), 'Une carte hors ligne'),
    vue(fenetre('Arrêter l\'itinéraire au départ ?', 'Il passe de 40 à 29 km et remplace l\'ancien.', ['Garder 40 km', 'Arrêter au départ']), 'Un itinéraire enregistré qui repasse par son départ'),
    vue(fenetre('Ouvrir cet itinéraire ?', 'Le guidage en cours s\'arrêtera. Ta sortie continue.', ['Rester guidé', 'Ouvrir']), 'Pendant un guidage'),
    vue(fenetre('Renommer', '', ['Annuler', 'Renommer'], { champ }), 'Une sortie, un itinéraire ou un segment')]);
}

export const PLANCHES = [
  { n: 40, nom: 'ecrans-vides', titre: 'Écrans vides', planche: true, dpr: 1.5, dessine: vides },
  { n: 41, nom: 'messages-et-erreurs', titre: 'Messages et erreurs', planche: true, dpr: 1.5, dessine: messages },
  { n: 42, nom: 'menus-et-confirmations', titre: 'Menus et confirmations', planche: true, dpr: 1.5, dessine: menus },
];
