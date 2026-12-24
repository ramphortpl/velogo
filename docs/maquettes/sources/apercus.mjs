// Range les images par groupe, côte à côte, pour les parcourir d'un coup d'œil dans docs/STYLE.md. À lancer après fabrique.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { MAQUETTES, ouvreServeur, lanceNavigateur, enWebp, enParallele } from './outils/navigateur.mjs';
import { ecrans, travauxDe, sortie } from './fabrique.mjs';

/** `l` : largeur d'une vignette. `themes` : ceux à montrer, clair et sombre d'ordinaire. */
export const GROUPES = [
  { nom: 'plein-soleil', numeros: [9, 11, 12, 13, 14, 15, 16], themes: ['soleil'], l: 361 },
  { nom: 'lancement', numeros: [51, 17, 48], l: 304 },
  { nom: 'sur-la-route', numeros: [9, 11, 12, 13, 14, 15, 16], l: 304 },
  { nom: 'notification', numeros: [50], l: 960 },
  { nom: 'avant-de-partir', numeros: [18, 19, 52, 20, 21], l: 304 },
  { nom: 'itineraires', numeros: [49, 22, 23, 24, 25, 26, 27, 28], l: 304 },
  { nom: 'mes-sorties', numeros: [30, 31, 32, 33, 34, 35, 36, 37], l: 304 },
  { nom: 'reglages', numeros: [29, 38, 39], l: 304 },
  { nom: 'planches', numeros: [40, 41, 42], themes: ['clair'], l: 625 },
  { nom: 'tablette', numeros: [43, 44, 45, 46], l: 471 },
];
const LARGEUR = 2000;

function pageDe(groupe, tous) {
  const themes = groupe.themes ?? ['clair', 'sombre'];
  const montre = (e) => groupe.numeros.includes(e.n) && travauxDe([e]).some(({ th }) => themes.includes(th));
  const vues = tous.filter(montre).sort((a, b) => groupe.numeros.indexOf(a.n) - groupe.numeros.indexOf(b.n)).map((e) => {
    const images = travauxDe([e]).filter(({ th }) => themes.includes(th)).map(({ th }) => `<img src="/maquettes/${sortie(e, th)}" alt="" style="width:${groupe.l}px;display:block">`);
    return `<figure style="display:flex;flex-direction:column;gap:14px"><figcaption style="max-width:${images.length * (groupe.l + 12)}px;min-height:68px;display:flex;align-items:flex-end;font:700 28px/33px Archivo;color:#0B1512">${e.n} · ${e.titre}</figcaption><div style="display:flex;align-items:flex-start;gap:12px">${images.join('')}</div></figure>`;
  });
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="/outils/style.css"></head><body><div style="width:${LARGEUR}px;padding:20px 28px 32px;display:flex;flex-wrap:wrap;gap:22px 34px;background:#B7C1BC">${vues.join('')}</div></body></html>`;
}

if (process.argv[1]?.endsWith('apercus.mjs')) {
  const debut = Date.now(); const voulus = process.argv.slice(2); const tous = await ecrans(); const liste = GROUPES.filter((g) => !voulus.length || voulus.includes(g.nom));
  const serveur = await ouvreServeur(Object.fromEntries(liste.map((g) => [g.nom, pageDe(g, tous)]))); const navigateur = await lanceNavigateur();
  fs.mkdirSync(path.join(MAQUETTES, 'apercus'), { recursive: true });
  await enParallele(liste, 4, async (g) => {
    const p = await navigateur.newPage({ viewport: { width: LARGEUR, height: 900 } }); await p.goto(`${serveur.adresse}/page/${g.nom}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    fs.writeFileSync(path.join(MAQUETTES, 'apercus', `${g.nom}.webp`), await enWebp(p, await p.locator('body > *').first().screenshot(), 0.82)); await p.close();
  });
  await navigateur.close(); serveur.ferme(); console.log(`${liste.length} aperçus en ${Math.round((Date.now() - debut) / 1000)} s`);
}
