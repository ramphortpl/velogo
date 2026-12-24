// Photographie les cartes des maquettes : vraies rues, vrai relief, vrais itinéraires. `node cartes.mjs [nom…]`
// Les images vont dans cartes/ (hors du dépôt : elles se refont d'une commande).
import fs from 'node:fs';
import path from 'node:path';
import { SOURCES, ouvreServeur, lanceNavigateur, enWebp, enParallele } from './outils/navigateur.mjs';
import { trace, morceau, pointA, cap, emprise, metres } from './outils/traces.mjs';

const petite = trace('petite-boucle'); const grande = trace('grande-corniche');
const kmDe = (t, i) => t.cumul[i];
/** Le virage de La Turbie : à droite dans l'avenue du Cap d'Ail (consigne n° 358 de BRouter). */
export const VIRAGE = kmDe(petite, 358);
export const GUIDAGE = { position: VIRAGE - 150, virage: VIRAGE };
/** Le point de la grande boucle qui a manqué ce virage : tout droit sur la Grande Corniche, à 60 m du tracé. */
const ecartAu = (p) => Math.min(...petite.points.map((q) => metres(p, q)));
const carrefour = petite.points[358];
const auCarrefour = grande.cumul[grande.points.reduce((m, p, i) => (metres(p, carrefour) < metres(grande.points[m], carrefour) ? i : m), 0)];
let perdu = auCarrefour + 40; while (ecartAu(pointA(grande, perdu)) < 60) perdu += 2;
export const PERDU = perdu;

/** La flèche de la manœuvre : une tige le long du tracé, et sa pointe, un triangle posé à plat sur la carte. */
function fleche(t, m, avant = 34, apres = 26, taille = 13) {
  const bout = pointA(t, m + apres); const sens = (cap(t, m + apres - 2, 8) * Math.PI) / 180;
  const vers = (avance, cote) => {
    const [n, e] = [avance * Math.cos(sens) - cote * Math.sin(sens), avance * Math.sin(sens) + cote * Math.cos(sens)];
    return [bout[0] + e / (111320 * Math.cos((bout[1] * Math.PI) / 180)), bout[1] + n / 111320];
  };
  const triangle = [vers(taille, 0), vers(-1, taille * 0.72), vers(-1, -taille * 0.72), vers(taille, 0)];
  return { manoeuvre: morceau(t, m - avant, m + apres - 1), pointe: { type: 'Polygon', coordinates: [triangle] }, tige: morceau(t, m + apres - 7, m + apres + 2) };
}
const P1 = petite.points[0]; const P2 = pointA(petite, kmDe(petite, 206)); const P3 = petite.points[358];
export const POINTS = { 1: P1, 2: P2, 3: P3 };
/** À combien de mètres du départ se trouve chaque point. */
export const POINTS_KM = { 1: 0, 2: kmDe(petite, 206), 3: kmDe(petite, 358) };

/** Montée choisie comme segment : de la Moyenne Corniche au point le plus haut, dans la grande boucle. */
const haut = grande.altitudes.indexOf(Math.max(...grande.altitudes)) * (grande.total / (grande.altitudes.length - 1));
export const COTE = { de: haut - 5800, a: haut };

export const CARTES = {
  rouler: { l: 390, h: 600, centre: [7.3999, 43.7337], zoom: 13.1, noms: 'routes', maxNoms: 14, zones: [[0, 36, 390, 64], [322, 436, 68, 120], [0, 560, 170, 40], [100, 400, 100, 100]], reperes: { position: [7.3963, 43.7256] } },
  'rouler-itineraire': { l: 390, h: 600, emprise: emprise(morceau(petite)), marges: { top: 128, bottom: 86, left: 26, right: 74 }, noms: 'villes', traces: { aSuivre: morceau(petite) }, reperes: { position: P1 }, zones: [[0, 36, 390, 64], [322, 390, 68, 160], [0, 560, 230, 40]], autour: 34 },
  itineraire: { l: 390, h: 560, centre: [7.3865, 43.7391], zoom: 12.575, noms: 'villes', traces: { aSuivre: morceau(petite) }, reperes: POINTS, zones: [[0, 36, 390, 90], [6, 412, 116, 68], [0, 496, 390, 64]], autour: 20, poses: { 'La Turbie': [310, 167], 'Èze': [38, 365], "Cap-d'Ail": [330, 472] } },
  calcul: { l: 390, h: 560, centre: [7.3865, 43.7391], zoom: 12.575, noms: 'villes', traces: { aSuivre: morceau(petite, 0, POINTS_KM[2]) }, reperes: POINTS, zones: [[0, 36, 390, 90], [6, 412, 116, 68], [0, 496, 390, 64]], autour: 20, poses: { 'La Turbie': [310, 167], 'Èze': [38, 365], "Cap-d'Ail": [330, 472] } },
  vierge: { l: 390, h: 640, centre: [7.3865, 43.7360], zoom: 12.575, noms: 'routes', maxNoms: 12, reperes: { position: [7.3963, 43.7256] }, zones: [[0, 36, 390, 90], [6, 520, 116, 68], [322, 440, 68, 200]] },
  point: { l: 390, h: 620, emprise: emprise(morceau(petite)), marges: { top: 150, bottom: 110, left: 46, right: 46 }, noms: 'villes', traces: { aSuivre: morceau(petite) }, reperes: POINTS, zones: [[0, 36, 390, 90]], autour: 26, poses: { 'La Turbie': [318, 166], 'Èze': [46, 361] } },
  guidage: { l: 393, h: 851, themes: ['clair', 'sombre', 'soleil'], centre: pointA(petite, GUIDAGE.position), zoom: 16.45, cap: cap(petite, GUIDAGE.position + 30, 60), pente: 50, decale: [0, -98], noms: 'rues', maxNoms: 4, longueurMin: 90, epaisseur: 3.4, tailleNoms: 1.15,
    traces: { parcourue: morceau(petite, GUIDAGE.position - 700, GUIDAGE.position), aSuivre: morceau(petite, GUIDAGE.position, GUIDAGE.position + 2600), ...fleche(petite, GUIDAGE.virage) },
    ajoute: [{ texte: "Avenue du Cap d'Ail", p: petite.points[372], genre: 'rue', d: [36, 30] }], retire: ["Avenue des Anciens Combattants d'AFN", 'Place Neuve'],
    reperes: { position: pointA(petite, GUIDAGE.position) }, zones: [[0, 0, 393, 336], [0, 560, 393, 290], [310, 300, 83, 290], [130, 460, 130, 120]] },
  hors: { l: 393, h: 851, themes: ['clair', 'sombre', 'soleil'], centre: pointA(grande, PERDU), zoom: 16.3, cap: cap(grande, PERDU, 40), pente: 50, decale: [0, -36], noms: 'rues', maxNoms: 4, longueurMin: 90, epaisseur: 3.4, tailleNoms: 1.15,
    // La trace rose ne se voit que là où l'on a quitté l'itinéraire : ailleurs, la partie faite, grise, la recouvre.
    traces: { parcourue: morceau(petite, GUIDAGE.virage - 500, GUIDAGE.virage - 4), aSuivre: morceau(petite, GUIDAGE.virage - 4, GUIDAGE.virage + 2600), faite: morceau(grande, auCarrefour, PERDU) },
    reperes: { position: pointA(grande, PERDU), virage: carrefour }, zones: [[0, 0, 393, 346], [0, 560, 393, 290], [310, 320, 83, 270], [120, 400, 150, 130]] },
  arrivee: { l: 393, h: 851, themes: ['clair', 'sombre', 'soleil'], centre: pointA(petite, petite.total - 12), zoom: 16.75, cap: cap(petite, petite.total - 40, 50), pente: 50, decale: [0, -98], noms: 'rues', maxNoms: 4, longueurMin: 40, epaisseur: 3.4, tailleNoms: 1.15,
    traces: { parcourue: morceau(petite, petite.total - 900, petite.total - 12), aSuivre: morceau(petite, petite.total - 12) },
    reperes: { position: pointA(petite, petite.total - 12), arrivee: pointA(petite, petite.total) }, zones: [[0, 0, 393, 312], [0, 560, 393, 290], [310, 300, 83, 290], [130, 430, 130, 150]] },
  sortie: { l: 393, h: 851, themes: ['clair', 'sombre', 'soleil'], centre: pointA(grande, 19200), zoom: 15.1, cap: cap(grande, 19200, 300), decale: [0, -70], noms: 'routes', maxNoms: 9, longueurMin: 40, epaisseur: 1.5,
    traces: { faite: morceau(grande, 0, 19200) }, reperes: { position: pointA(grande, 19200) }, zones: [[0, 0, 393, 236], [0, 640, 393, 220], [310, 390, 83, 260], [130, 430, 130, 130]] },
  detail: { l: 390, h: 400, emprise: emprise(morceau(grande)), marges: { top: 118, bottom: 104, left: 26, right: 26 }, noms: 'villes', traces: { faite: morceau(grande) }, reperes: { depart: P1, curseur: pointA(grande, 6200) }, zones: [[0, 40, 390, 76], [0, 316, 390, 84]] },
  'accueil-1': { l: 390, h: 300, emprise: emprise(morceau(grande)), marges: { top: 34, bottom: 92, left: 24, right: 24 }, noms: 'villes', traces: { faite: morceau(grande) }, zones: [[0, 0, 200, 26], [0, 216, 390, 84]] },
  'accueil-2': { l: 390, h: 300, emprise: emprise(morceau(petite)), marges: { top: 34, bottom: 92, left: 40, right: 40 }, noms: 'villes', traces: { faite: morceau(petite) }, zones: [[0, 0, 200, 26], [0, 216, 390, 84]] },
  segment: { l: 390, h: 340, emprise: emprise(morceau(grande, COTE.de, COTE.a)), marges: { top: 118, bottom: 96, left: 46, right: 46 }, noms: 'villes', traces: { faite: morceau(grande, COTE.de, COTE.a) }, reperes: { debut: pointA(grande, COTE.de), fin: pointA(grande, COTE.a) }, zones: [[0, 40, 390, 76], [0, 256, 390, 84]] },
  'creer-segment': { l: 390, h: 300, emprise: emprise(morceau(grande)), marges: { top: 116, bottom: 34, left: 30, right: 30 }, noms: 'villes', maxNoms: 3, traces: { secondaire: morceau(grande), faite: morceau(grande, COTE.de, COTE.a) }, reperes: { debut: pointA(grande, COTE.de), fin: pointA(grande, COTE.a) }, zones: [[0, 36, 390, 72]] },
  france: { l: 390, h: 470, emprise: [[-4.9, 41.6], [8.9, 51.1]], marges: { top: 30, bottom: 20, left: 14, right: 14 }, noms: 'main', zones: [[0, 0, 390, 36]],
    ajoute: [{ texte: 'Paris', p: [2.3522, 48.8566], genre: 'village' }, { texte: 'Lille', p: [3.0573, 50.6292], genre: 'village' }, { texte: 'Strasbourg', p: [7.7521, 48.5734], genre: 'village' }, { texte: 'Rennes', p: [-1.6778, 48.1173], genre: 'village' }, { texte: 'Nantes', p: [-1.5536, 47.2184], genre: 'village' }, { texte: 'Dijon', p: [5.0415, 47.322], genre: 'village' }, { texte: 'Lyon', p: [4.8357, 45.764], genre: 'village' }, { texte: 'Bordeaux', p: [-0.5792, 44.8378], genre: 'village' }, { texte: 'Toulouse', p: [1.4442, 43.6047], genre: 'village' }, { texte: 'Marseille', p: [5.3698, 43.2965], genre: 'village' }, { texte: 'Nice', p: [7.262, 43.7102], genre: 'village' }, { texte: 'Ajaccio', p: [8.7369, 41.9192], genre: 'village' }] },
  affiche: { l: 540, h: 452, themes: ['clair'], emprise: emprise(morceau(petite)), marges: { top: 40, bottom: 92, left: 62, right: 62 }, noms: 'villes', traces: { aSuivre: morceau(petite) }, reperes: { depart: P1 }, epaisseur: 1.35, tailleNoms: 1.15, zones: [[0, 0, 200, 30], [0, 360, 540, 92]] },
  'tablette-detail': { l: 788, h: 380, dpr: 1.5, emprise: emprise(morceau(grande)), marges: { top: 56, bottom: 104, left: 60, right: 60 }, noms: 'villes', traces: { faite: morceau(grande) }, reperes: { depart: P1 }, zones: [[0, 0, 240, 70], [570, 0, 218, 70], [0, 290, 788, 90]] },
  'tablette-itineraire': { l: 788, h: 800, dpr: 1.5, emprise: emprise(morceau(petite)), marges: { top: 70, bottom: 90, left: 90, right: 110 }, noms: 'routes', maxNoms: 18, traces: { aSuivre: morceau(petite) }, reperes: POINTS, zones: [[0, 0, 300, 40], [700, 640, 88, 160], [0, 690, 150, 110]], autour: 20 },
  'tablette-guidage': { l: 790, h: 800, dpr: 1.5, centre: pointA(petite, GUIDAGE.position), zoom: 17.25, cap: cap(petite, GUIDAGE.position + 30, 60), pente: 50, decale: [0, -190], noms: 'rues', maxNoms: 7, longueurMin: 90, epaisseur: 3.6, tailleNoms: 1.3,
    traces: { parcourue: morceau(petite, GUIDAGE.position - 700, GUIDAGE.position), aSuivre: morceau(petite, GUIDAGE.position, GUIDAGE.position + 2600), ...fleche(petite, GUIDAGE.virage) },
    ajoute: [{ texte: "Avenue du Cap d'Ail", p: petite.points[374], genre: 'rue', d: [64, 28] }], retire: ["Avenue des Anciens Combattants d'AFN", 'Place Neuve'],
    reperes: { position: pointA(petite, GUIDAGE.position) }, zones: [[0, 0, 800, 60], [700, 480, 100, 320], [330, 520, 140, 130]] },
  'fond-plan': { l: 173, h: 92, centre: [7.4003, 43.7440], zoom: 14, noms: false },
  'fond-hors-ligne': { l: 173, h: 92, centre: [7.4003, 43.7440], zoom: 13, noms: false },
};

const DOSSIER = path.join(SOURCES, 'cartes');

export async function fabriqueCartes(demandees = [], { force = true } = {}) {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const travaux = [];
  for (const [nom, spec] of Object.entries(CARTES)) {
    if (demandees.length && !demandees.some((d) => nom === d || (d.endsWith('*') && nom.startsWith(d.slice(0, -1))))) continue;
    for (const theme of spec.themes ?? ['clair', 'sombre']) {
      if (!force && fs.existsSync(path.join(DOSSIER, `${nom}-${theme}.webp`))) continue;
      travaux.push({ nom, theme, spec });
    }
  }
  if (!travaux.length) return 0;
  const serveur = await ouvreServeur(); const navigateur = await lanceNavigateur();
  const pages = new Map();
  await enParallele(travaux, 4, async ({ nom, theme, spec }, rang) => {
    const dpr = theme === 'soleil' ? 2.75 : spec.dpr ?? 2; const cle = `${rang}-${dpr}`;
    if (!pages.has(cle)) {
      const contexte = await navigateur.newContext({ deviceScaleFactor: dpr, viewport: { width: 860, height: 900 } });
      const page = await contexte.newPage(); await page.goto(serveur.adresse + '/outils/page-carte.html'); await page.waitForFunction(() => window.pret);
      pages.set(cle, page);
    }
    const page = pages.get(cle); const { themes, dpr: _, ...reste } = spec;
    const lu = await page.evaluate((s) => window.dessine(s), { theme, ...reste });
    if (lu.erreurs.length) console.log(`  ${nom} (${theme}) : ${lu.erreurs[0]}`);
    const png = await page.locator('#cadre').screenshot();
    fs.writeFileSync(path.join(DOSSIER, `${nom}-${theme}.webp`), await enWebp(page, png, 0.92));
    fs.writeFileSync(path.join(DOSSIER, `${nom}.json`), JSON.stringify({ reperes: lu.reperes, zoom: lu.zoom, cap: Math.round(lu.cap), l: spec.l, h: spec.h }));
  });
  await navigateur.close(); serveur.ferme();
  return travaux.length;
}

if (process.argv[1]?.endsWith('cartes.mjs')) {
  const debut = Date.now(); const n = await fabriqueCartes(process.argv.slice(2));
  console.log(`${n} cartes en ${Math.round((Date.now() - debut) / 1000)} s`);
}
