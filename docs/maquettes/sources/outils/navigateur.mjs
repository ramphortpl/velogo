// Un petit serveur local et un navigateur sans fenêtre, partagés par les cartes, les images et les contrôles.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const SOURCES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MAQUETTES = path.resolve(SOURCES, '..');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.json': 'application/json' };

/** Sert le dossier des sources, et les pages fabriquées en mémoire sous /page/<nom>. */
export async function ouvreServeur(pages = {}) {
  const serveur = http.createServer((req, res) => {
    const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (chemin.startsWith('/page/')) {
      const contenu = pages[chemin.slice(6)];
      res.writeHead(contenu ? 200 : 404, { 'content-type': TYPES['.html'] });
      return res.end(contenu ?? 'page absente');
    }
    const fichier = path.join(chemin.startsWith('/maquettes/') ? MAQUETTES : SOURCES, chemin.replace('/maquettes/', '/'));
    if (!fichier.startsWith(MAQUETTES) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
      res.writeHead(404); return res.end();
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(fichier)] ?? 'application/octet-stream' });
    fs.createReadStream(fichier).pipe(res);
  });
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  return { adresse: `http://127.0.0.1:${serveur.address().port}`, ferme: () => serveur.close() };
}

/** Le navigateur de Playwright déjà présent sur l'ordinateur : rien n'est téléchargé. */
function cheminNavigateur() {
  if (process.env.VELOGO_NAVIGATEUR) return process.env.VELOGO_NAVIGATEUR;
  const base = path.join(os.homedir(), '.cache/ms-playwright');
  const trouves = fs.readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort()
    .map((d) => path.join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell')).filter((f) => fs.existsSync(f));
  if (!trouves.length) throw new Error('Aucun navigateur trouvé dans ' + base);
  return trouves.at(-1);
}

export const lanceNavigateur = () => chromium.launch({
  executablePath: cheminNavigateur(),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--font-render-hinting=none'],
});

/** Change une image PNG en WebP, avec l'encodeur du navigateur. */
export async function enWebp(page, png, qualite = 0.9, taille = null) {
  const b64 = await page.evaluate(async ([donnees, q, coupe]) => {
    const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + donnees)).blob());
    const toile = new OffscreenCanvas(...(coupe ?? [image.width, image.height]));
    toile.getContext('2d').drawImage(image, 0, 0);
    const blob = await toile.convertToBlob({ type: 'image/webp', quality: q });
    const octets = new Uint8Array(await blob.arrayBuffer());
    let texte = '';
    for (let i = 0; i < octets.length; i += 32768) texte += String.fromCharCode(...octets.subarray(i, i + 32768));
    return btoa(texte);
  }, [png.toString('base64'), qualite, taille]);
  return Buffer.from(b64, 'base64');
}

/** Fait passer une liste de travaux, plusieurs à la fois. */
export async function enParallele(travaux, combien, fait) {
  const file = [...travaux];
  await Promise.all(Array.from({ length: Math.min(combien, file.length) }, async (_, rang) => {
    while (file.length) await fait(file.shift(), rang);
  }));
}
