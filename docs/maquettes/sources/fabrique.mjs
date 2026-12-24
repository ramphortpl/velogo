// Refait les images des maquettes. `node fabrique.mjs` : toutes ; `node fabrique.mjs 11 12 route` : celles-là.
import fs from 'node:fs';
import path from 'node:path';
import { MAQUETTES, ouvreServeur, lanceNavigateur, enWebp, enParallele } from './outils/navigateur.mjs';
import { fabriqueCartes } from './cartes.mjs';

export const DOSSIERS = { clair: 'clair', sombre: 'sombre', soleil: 'plein-soleil' };
/** Un thème et la taille de l'écran. En plein soleil : l'écran exact du Mi 9 Lite, 1080 × 2340 points. */
export function theme(nom, e = {}) {
  if (e.tablette) return { nom, L: 1280, H: 800, dpr: 1.5, tablette: true };
  if (nom === 'soleil') return { nom, L: 393, H: 851, dpr: e.dpr ?? 2.75 };
  return { nom, L: 390, H: 844, dpr: e.dpr ?? 2 };
}
export async function ecrans() {
  const fichiers = fs.readdirSync(new URL('./ecrans/', import.meta.url)).filter((f) => f.endsWith('.mjs')).sort();
  const groupes = await Promise.all(fichiers.map((f) => import(`./ecrans/${f}`)));
  return groupes.flatMap((g) => Object.values(g).filter(Array.isArray).flat()).filter((e) => e?.n).sort((a, b) => a.n - b.n); // à numéro égal, l'ordre du fichier
}
/** Typographie : un nombre garde son unité, « ? », « : » et les guillemets gardent leur mot. */
const MOIS = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|janv\\.|févr\\.|juil\\.|sept\\.|oct\\.|nov\\.|déc\\.';
const insecables = (html) => html.replace(/>([^<]+)(?=<)/g, (_, t) => `>${t
  .replace(/« /g, '«\u00a0').replace(/ (»|\?|!|:|;)/g, '\u00a0$1')
  .replace(/(\d) (?=(?:km\/h|km|min|mm|m|h|Mo|Go|%|W|sorties?|passages?)(?![\p{L}]))/gu, '$1\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(new RegExp(`(\\d) (?=(?:${MOIS}))`, 'g'), '$1\u00a0').replace(/\bkm (?=\d)/g, 'km\u00a0')}`);
export const cle = (e, th) => `${e.n}-${e.nom}-${th}`;
export function page(e, th) {
  const T = theme(th, e);
  return `<!doctype html><html lang="fr" data-theme="${th}"><head><meta charset="utf-8"><title>${e.titre}</title><link rel="stylesheet" href="/outils/style.css"></head><body data-theme="${th}">${insecables(e.dessine(T))}</body></html>`;
}
export function sortie(e, th) {
  if (e.tablette) return `tablette/${e.n}-${e.nom}-${th}.webp`;
  return `${DOSSIERS[th]}/${e.n}-${e.nom}.webp`;
}
export const travauxDe = (liste) => liste.flatMap((e) => (e.themes ?? ['clair', 'sombre']).map((th) => ({ e, th })));

if (process.argv[1]?.endsWith('fabrique.mjs')) {
  const debut = Date.now(); const voulus = process.argv.slice(2);
  const nouvelles = await fabriqueCartes([], { force: false }); if (nouvelles) console.log(`${nouvelles} cartes manquantes refaites`);
  let liste = await ecrans();
  if (voulus.length) liste = liste.filter((e) => voulus.includes(String(e.n)) || voulus.includes(e.nom));
  const travaux = travauxDe(liste); const pages = Object.fromEntries(travaux.map(({ e, th }) => [cle(e, th), page(e, th)]));
  const serveur = await ouvreServeur(pages); const navigateur = await lanceNavigateur(); const ouvertes = new Map();
  await enParallele(travaux, 6, async ({ e, th }, rang) => {
    const { dpr } = theme(th, e); const c = `${rang}-${dpr}`;
    if (!ouvertes.has(c)) ouvertes.set(c, await (await navigateur.newContext({ deviceScaleFactor: dpr, viewport: { width: 1700, height: 900 } })).newPage());
    const p = ouvertes.get(c); await p.goto(`${serveur.adresse}/page/${encodeURIComponent(cle(e, th))}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const png = await p.locator('body > *').first().screenshot();
    const fichier = path.join(MAQUETTES, sortie(e, th)); fs.mkdirSync(path.dirname(fichier), { recursive: true });
    fs.writeFileSync(fichier, await enWebp(p, png, e.qualite ?? 0.9, th === 'soleil' && !e.planche ? [1080, 2340] : null));
  });
  await navigateur.close(); serveur.ferme();
  console.log(`${travaux.length} images en ${Math.round((Date.now() - debut) / 1000)} s`);
}
