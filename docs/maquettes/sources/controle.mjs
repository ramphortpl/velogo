// Contrôle chaque écran, dans chaque thème : contraste, zones de touche, textes coupés ou cachés, police, jaune, formes.
// Puis compare les textes du cahier des charges (partie 3) à ceux des écrans. `node controle.mjs [numéros ou noms]`
import fs from 'node:fs';
import { ouvreServeur, lanceNavigateur, enParallele } from './outils/navigateur.mjs';
import { fabriqueCartes } from './cartes.mjs';
import { ecrans, page, cle, travauxDe } from './fabrique.mjs';

/** Écrans utilisés en roulant : les cibles y font 56 dp au moins, au lieu de 48. */
const EN_ROULANT = [9, 11, 12, 13, 14, 15, 16, 45, 46];

/** Les textes cités par le cahier qui n'ont pas d'écran au jalon 1, et pourquoi. */
const SANS_ECRAN = {
  'Communauté': 'jalon 11', 'bientôt': 'mot interdit, pas un texte', 'fused': 'nom technique', 'network': 'nom technique',
  'Mapbox Satellite': 'absent tant que MAPBOX_SATELLITE ne vaut pas « oui »', 'fusible': 'nom technique',
  'related to vehicle usage': 'conditions de Mapbox',
  'Dans 150 mètres, tourne à gauche, rue de la Gare': 'dit par la voix', 'D 81': 'dit par la voix', 'départementale 81': 'dit par la voix',
  "Tu t'écartes de l'itinéraire.": 'dit par la voix', 'améliorer': 'mot entre guillemets, pas un texte', 'huit': 'mot entre guillemets, pas un texte',
  'queue': 'nom technique', 'depuis ma position': 'mot entre guillemets, pas un texte', '…, puis …': 'écran 47, « À gauche, puis à droite »',
  'Ton meilleur temps sur 10 km': 'exemple ; « sur 20 km » aux écrans 30 et 31', 'VeloGo x.y.z est disponible': 'écran 38, avec un numéro',
  '11 à 14° · vent de face 15 km/h · pluie vers 15:30 (km 24)': 'exemple ; écran 21, avec ses heures',
  'Départ · <adresse>': 'écran 42, avec une adresse',
};

/**
 * Jusqu'où les textes s'agrandissent (docs/STYLE.md) : 130 % sur les écrans où l'on roule, 200 % ailleurs. Hors de l'essai : l'affiche
 * (une image), l'écran de démarrage (sans texte), la notification (dessinée par Android), la page des composants, et les deux écrans
 * de la tablette où l'on ne roule pas.
 */
const PAS_AGRANDIS = [28, 43, 44, 47, 50, 51];
const agrandissement = (e) => (EN_ROULANT.includes(e.n) ? 130 : PAS_AGRANDIS.includes(e.n) ? 0 : 200);
/**
 * Exécuté dans la page : agrandit les textes selon le barème d'Android 14 et plus (FontScaleConverterFactory) : les petits
 * doublent, les grands chiffres presque pas. Les onglets et ce qui flotte sur une carte s'arrêtent à 130 %.
 */
function agrandit(taux) {
  const de = [8, 10, 12, 14, 18, 20, 24, 30, 100]; const bareme = { 130: [10.4, 13, 15.6, 18.8, 21.6, 23.6, 26.4, 30, 100], 200: [16, 20, 24, 26, 30, 34, 36, 38, 100] };
  const f = (s, vers) => { if (s <= 8) return (s * vers[0]) / 8; if (s >= 100) return s; const i = de.findIndex((x) => x >= s); return vers[i - 1] + ((s - de[i - 1]) / (de[i] - de[i - 1])) * (vers[i] - vers[i - 1]); };
  const ecrit = (e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim());
  const neuf = [...document.body.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) && !e.closest('[data-reduit]') && ecrit(e)).map((e) => {
    const s = getComputedStyle(e); const t = parseFloat(s.fontSize); const g = f(t, bareme[e.closest('.onglets, .mention, .pose') ? 130 : taux]);
    return [e, `${g}px`, s.lineHeight === '0px' ? '0px' : s.display === 'inline' && ecrit(e.parentElement) ? 'inherit' : `${(parseFloat(s.lineHeight) || t * 1.25) * (g / t)}px`]; // une unité garde la ligne de son chiffre
  });
  for (const [e, t, l] of neuf) { e.style.fontSize = t; e.style.lineHeight = l; }
  document.body.classList.add(`texte-${taux}`);
}

/** Exécuté dans la page : relève les textes, les cibles et les défauts de forme. */
function releve({ mini }) {
  const racine = document.body.firstElementChild; const R = racine.getBoundingClientRect(); const defauts = []; const textes = []; const mots = [];
  const court = (t) => t.replace(/\s+/g, ' ').trim().slice(0, 46);
  const opacite = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; };
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let nd = marche.nextNode(); nd; nd = marche.nextNode()) {
    const t = nd.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const e = nd.parentElement; const s = getComputedStyle(e); mots.push(t);
    if (s.visibility === 'hidden' || s.display === 'none' || e.closest('.cache')) continue;
    const svg = e instanceof SVGTextContentElement; const plage = document.createRange(); plage.selectNodeContents(nd);
    const echelle = e.getBoundingClientRect().width && !svg ? e.getBoundingClientRect().width / (e.offsetWidth || 1) : 1;
    for (const q of plage.getClientRects()) {
      if (q.width < 2 || q.height < 2) continue;
      const taille = parseFloat(s.fontSize); const cx = q.left + q.width / 2; const cy = q.top + q.height / 2;
      const points = [[cx, cy], [q.left + 3, cy], [q.right - 3, cy]]; let cache = false; let fondInactif = false;
      for (const [x, y] of points) {
        const haut = document.elementFromPoint(x, y); if (!haut || haut === e || e.contains(haut) || haut.contains(e)) continue;
        // Derrière une feuille ouverte, rien ne se lit ; et l'appli recadre la carte quand son panneau grandit avec les textes.
        if (haut.closest('.voile, .feuille, .fenetre') && !e.closest('.feuille, .fenetre')) fondInactif = true;
        else if (haut.closest('.texte-200 .sous-carte') && e.closest('svg[aria-label^="Point"]')) fondInactif = true; else if (!e.closest('[data-reduit]')) cache = haut.className || haut.tagName;
      }
      if (fondInactif) continue;
      const horsCadre = q.left > R.right || q.top > R.bottom || q.bottom < R.top || q.right < R.left; const defile = e.closest('[data-defile]');
      if (defile) { const c = defile.getBoundingClientRect(); if (horsCadre || q.right > Math.min(c.right, R.right) || q.bottom > Math.min(c.bottom, R.bottom)) continue; }
      if (cache) defauts.push(`texte caché : « ${court(t)} » sous ${typeof cache === 'string' ? cache : 'un dessin'}`);
      // Un gros chiffre dont un dessin, peint par-dessus, cache le sommet ou le pied : dans Archivo, à 0,18 et 0,88 fois sa taille.
      else if (taille >= 24 && /^[\d\p{Lu}]/u.test(t) && !e.closest('[data-reduit]') && [0.19, 0.87].some((k) => [q.left + 0.3 * taille, cx].some((x) => {
        const haut = document.elementFromPoint(x, q.top + k * taille); return haut && haut !== e && haut.tagName !== 'svg' && !e.contains(haut) && !haut.contains(e) && !haut.closest('.voile, .feuille, .fenetre'); }))) defauts.push(`texte rogné par un dessin : « ${court(t)} »`);
      let coupe = q.left < R.left - 1 || q.right > R.right + 1 || q.top < R.top - 1 || q.bottom > R.bottom + 1;
      for (let x = e; x && x !== racine.parentElement; x = x.parentElement) {
        const o = getComputedStyle(x); if (o.overflow === 'visible' && o.overflowX === 'visible') continue;
        const c = x.getBoundingClientRect(); if (q.left < c.left - 1 || q.right > c.right + 1 || q.top < c.top - taille * 0.2 || q.bottom > c.bottom + taille * 0.2) coupe = true;
      }
      if (coupe) defauts.push(`texte coupé : « ${court(t)} »`);
      if (!s.fontFamily.startsWith('Archivo')) defauts.push(`police ${s.fontFamily.slice(0, 20)} : « ${court(t)} »`);
      const contour = svg && s.stroke !== 'none' && parseFloat(s.strokeWidth) >= 3 ? s.stroke : null;
      textes.push({ t: court(t), x: q.left - R.left, y: q.top - R.top, l: q.width, h: q.height, couleur: svg ? s.fill : s.color, contour, opacite: opacite(e), taille: taille * echelle, gras: Number(s.fontWeight) >= 700, reduit: Boolean(e.closest('[data-reduit]')) });
    }
  }
  // Deux textes l'un sur l'autre
  const serre = textes.map((a) => ({ ...a, y: a.y + a.h * 0.24, h: a.h * 0.52 }));
  for (let i = 0; i < serre.length; i++) for (let j = i + 1; j < serre.length; j++) {
    const [a, b] = [serre[i], serre[j]]; const l = Math.min(a.x + a.l, b.x + b.l) - Math.max(a.x, b.x); const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (l > 2 && h > 2) defauts.push(`textes superposés : « ${a.t} » et « ${b.t} »`);
  }
  // Zones de touche : une ligne entière compte pour son interrupteur
  const cibles = [...racine.querySelectorAll('button, a, [role=switch]')].map((e) => {
    const zone = e.matches('[role=switch]') ? e.closest('.ligne, button, .choix') ?? e.parentElement : e; const q = zone.getBoundingClientRect();
    const nom = e.getAttribute('aria-label') || e.textContent.trim();
    if (!nom) defauts.push('bouton sans nom pour TalkBack');
    const vu = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); const voile = vu?.closest('.voile, .feuille, .fenetre') && !e.closest('.feuille, .fenetre');
    if (!voile && !e.closest('[data-defile], [data-reduit]')) {
      if (q.left < R.left - 1 || q.right > R.right + 1 || q.top < R.top - 1 || q.bottom > R.bottom + 1) defauts.push(`bouton hors de l'écran : « ${court(nom)} »`);
      else if (vu && !zone.contains(vu) && !vu.contains(zone)) defauts.push(`bouton caché : « ${court(nom)} » sous ${vu.className || vu.tagName}`);
    }
    mots.push(nom); return { nom: court(nom), l: q.width, h: q.height, mini: e.matches('.mention') ? 48 : mini };
  });
  for (const { mini, ...c } of cibles) if (c.h < mini - 0.6 || c.l < Math.min(48, mini) - 0.6) defauts.push(`cible trop petite : « ${c.nom} » ${Math.round(c.l)} × ${Math.round(c.h)}`);
  for (const e of racine.querySelectorAll('svg[aria-label], img[alt]')) mots.push(e.getAttribute('aria-label') ?? e.alt);
  // Formes et couleurs interdites
  const teinte = (c) => { const m = c.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/); if (!m || m[4] === '0') return null; const [r, g, b] = m.slice(1, 4).map((v) => v / 255); const [x, n] = [Math.max(r, g, b), Math.min(r, g, b)]; if (x - n < 0.35) return null; const d = x - n; return 60 * (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4); };
  for (const e of racine.querySelectorAll('*')) {
    const s = getComputedStyle(e); const rayon = parseFloat(s.borderTopLeftRadius);
    for (const c of [s.color, s.backgroundColor, s.fill, s.stroke]) { const h = teinte(c); if (h !== null && h > 45 && h < 70 && !e.closest('[data-jaune]')) defauts.push(`jaune hors du maillot : ${c}`); }
    if (s.backdropFilter !== 'none' || (s.filter !== 'none' && !s.filter.startsWith('brightness'))) defauts.push('flou ou filtre');
    if (/gradient/.test(s.backgroundImage) && !e.matches('.rayures')) defauts.push('dégradé');
    if (rayon && ![2, 6, 8].includes(rayon) && !e.matches('.inter') && !s.borderTopLeftRadius.includes('%') && !e.closest('[data-android]')) defauts.push(`rayon de ${rayon}`);
  }
  if (/\p{Extended_Pictographic}/u.test(racine.textContent.replace(/[©]/g, ''))) defauts.push('emoji');
  if (textes.length && ![...document.fonts].some((f) => f.family.includes('Archivo') && f.status === 'loaded')) defauts.push('police Archivo non chargée');
  return { defauts, textes, mots, l: Math.ceil(R.width), h: Math.ceil(R.height) };
}

/** Exécuté dans la page : le contraste de chaque texte avec les points réellement dessinés derrière lui. */
async function contrastes({ png, textes }) {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const toile = new OffscreenCanvas(image.width, image.height); const d = toile.getContext('2d', { willReadFrequently: true }); d.drawImage(image, 0, 0);
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const lit = (c) => { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
  return textes.map((t) => {
    const x = Math.max(0, Math.floor(t.x)); const y = Math.max(0, Math.floor(t.y + t.h * 0.15)); const l = Math.max(1, Math.min(image.width - x, Math.ceil(t.l))); const h = Math.max(1, Math.min(image.height - y, Math.ceil(t.h * 0.7)));
    const p = d.getImageData(x, y, l, h).data; const [r, g, b, a] = lit(t.couleur); const o = a * t.opacite; const fixe = t.contour ? lit(t.contour) : null; const valeurs = []; const pas = Math.max(1, Math.floor((l * h) / 1500));
    for (let i = 0; i < l * h; i += pas) {
      const f = fixe ?? [p[4 * i], p[4 * i + 1], p[4 * i + 2]]; const mix = [r, g, b].map((v, k) => v * o + f[k] * (1 - o)); const [m, n] = [lum(...mix), lum(...f)];
      valeurs.push((Math.max(m, n) + 0.05) / (Math.min(m, n) + 0.05));
    }
    valeurs.sort((u, v) => u - v); return valeurs[Math.floor(valeurs.length * 0.1)];
  });
}

/** Les textes entre guillemets de la partie 3, guillemets imbriqués compris. */
function citations() {
  const tout = fs.readFileSync(new URL('../../CAHIER_DES_CHARGES.md', import.meta.url), 'utf8'); const t = tout.slice(tout.indexOf('## 3.1 '), tout.indexOf('## 3.18 ')).replace(/\s+/g, ' ');
  const sortie = []; const pile = [];
  for (let i = 0; i < t.length; i++) { if (t[i] === '«') pile.push(i); else if (t[i] === '»' && pile.length) { const de = pile.pop(); if (!pile.length) sortie.push(t.slice(de + 1, i).trim()); } }
  return [...new Set(sortie)];
}
/** Chaque image du dossier est montrée dans docs/STYLE.md, et chaque image citée par un document existe. */
function images() {
  const docs = new URL('../../', import.meta.url); const defauts = []; const lit = (f) => fs.readFileSync(new URL(f, docs), 'utf8');
  const citees = new Set([...lit('STYLE.md').matchAll(/\(maquettes\/([^)]+\.webp)\)/g)].map((m) => m[1])); const suivies = [...lit('PARITE.md').matchAll(/`((?:clair|sombre|tablette)\/[^`]+\.webp)`/g)].map((m) => m[1]);
  for (const f of new Set([...citees, ...suivies])) if (!fs.existsSync(new URL(`maquettes/${f}`, docs))) defauts.push(`image citée mais absente : ${f}`);
  for (const d of ['clair', 'sombre', 'tablette', 'apercus']) for (const f of fs.readdirSync(new URL(`maquettes/${d}/`, docs))) if (!citees.has(`${d}/${f}`)) defauts.push(`image absente de STYLE.md : ${d}/${f}`);
  return { defauts, nombre: citees.size };
}
const plat = (t) => t.toLowerCase().replace(/[\u00a0\u202f\s]+/g, ' ').replace(/’/g, "'").replace(/…$|\.$/, '').trim();

if (process.argv[1]?.endsWith('controle.mjs')) {
  const debut = Date.now(); await fabriqueCartes([], { force: false });
  const voulus = process.argv.slice(2); const tous = await ecrans(); const liste = voulus.length ? tous.filter((e) => voulus.includes(String(e.n)) || voulus.includes(e.nom)) : tous;
  const gardees = process.env.VOIR_AGRANDIS; // dossier où garder les images aux textes agrandis
  const travaux = [...travauxDe(liste), ...liste.filter(agrandissement).map((e) => ({ e, th: 'clair', grand: agrandissement(e) }))]; const pages = Object.fromEntries(travaux.map(({ e, th }) => [cle(e, th), page(e, th)]));
  const serveur = await ouvreServeur(pages); const navigateur = await lanceNavigateur(); const ouvertes = []; const mots = new Set(); let rates = 0; let vus = 0; let pire = { c: 99 }; let cibles = 0;
  await enParallele(travaux, 6, async ({ e, th, grand }, rang) => {
    const p = ouvertes[rang] ??= await (await navigateur.newContext({ viewport: { width: 1800, height: 3200 } })).newPage();
    await p.goto(`${serveur.adresse}/page/${encodeURIComponent(cle(e, th))}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    if (grand) { await p.evaluate(agrandit, grand); if (gardees) fs.writeFileSync(`${gardees}/${e.n}-${e.nom}.png`, await p.locator('body > *').first().screenshot()); }
    const r = await p.evaluate(releve, { mini: EN_ROULANT.includes(e.n) ? 56 : 48 }); r.mots.forEach((m) => mots.add(m)); vus += r.textes.length;
    await p.addStyleTag({ content: '* { color: transparent !important; } svg text { fill: transparent !important; stroke: transparent !important; }' });
    const png = (await p.locator('body > *').first().screenshot()).toString('base64'); const c = await p.evaluate(contrastes, { png, textes: r.textes });
    r.textes.forEach((t, i) => {
      if (t.reduit) return; const seuil = t.taille >= 24 || (t.taille >= 18.66 && t.gras) ? 3 : 4.5;
      if (c[i] / seuil < pire.c) pire = { c: c[i] / seuil, dit: `${c[i].toFixed(2)} pour « ${t.t} » (${e.n}, ${th}), ${seuil} demandé` };
      if (c[i] < seuil) r.defauts.push(`contraste ${c[i].toFixed(2)} : « ${t.t} »`);
    });
    const uniques = [...new Set(r.defauts)]; rates += uniques.length;
    if (uniques.length) console.log(`✗ ${e.n} ${e.nom} (${th}${grand ? `, textes à ${grand} %` : ''})\n    ${uniques.slice(0, 14).join('\n    ')}${uniques.length > 14 ? `\n    … et ${uniques.length - 14} autres` : ''}`);
  });
  await navigateur.close(); serveur.ferme();
  if (!voulus.length) {
    const ecrits = plat([...mots].join(' ¦ ')); const cites = citations(); const absents = cites.filter((c) => !ecrits.includes(plat(c)) && !(c in SANS_ECRAN));
    console.log(`Cahier, partie 3 : ${cites.length} textes cités, ${cites.filter((c) => ecrits.includes(plat(c))).length} sur un écran, ${cites.filter((c) => !ecrits.includes(plat(c)) && c in SANS_ECRAN).length} sans écran avec leur raison, ${absents.length} manquants`);
    const { defauts, nombre } = images(); console.log(`Documents : ${nombre} images montrées dans STYLE.md`);
    const inutiles = Object.keys(SANS_ECRAN).filter((c) => !cites.includes(c) || ecrits.includes(plat(c)));
    [...absents.map((a) => `« ${a} »`), ...inutiles.map((c) => `raison inutile : « ${c} »`), ...defauts].forEach((d) => console.log(`    ✗ ${d}`)); rates += absents.length + inutiles.length + defauts.length;
  }
  console.log(`${travaux.length} images, ${vus} textes contrôlés en ${Math.round((Date.now() - debut) / 1000)} s. Contraste le plus juste : ${pire.dit}.`);
  console.log(rates ? `${rates} défauts` : 'Aucun défaut'); process.exitCode = rates ? 1 : 0;
}
