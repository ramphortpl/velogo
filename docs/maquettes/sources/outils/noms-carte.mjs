// Pose les noms de lieux et de routes sur une carte, sans chevauchement et hors des boutons.

const COULEURS = {
  clair: { nom: '#06231B', second: '#51635B', contour: '#F6F9F7', eau: '#2F6F7D' },
  sombre: { nom: '#EEF8F3', second: '#9FB8AE', contour: '#0C1A15', eau: '#7FB4C0' },
  soleil: { nom: '#000000', second: '#000000', contour: '#FFFFFF', eau: '#000000' },
};
const toile = document.createElement('canvas').getContext('2d');

function mesure(texte, t, gras, large) {
  toile.font = `${gras} ${t}px Archivo`;
  if ('fontStretch' in toile) toile.fontStretch = large ? 'semi-expanded' : 'normal';
  return toile.measureText(texte).width;
}
const seCroisent = (a, b, m = 3) => a.x < b.x + b.l + m && b.x < a.x + a.l + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

/**
 * `s.noms` : 'villes', 'routes' ou 'rues' ; `s.zones` : rectangles à éviter [x, y, l, h] ;
 * `s.autour` : rayon à laisser libre autour des repères ; `s.poses` : place d'un nom sur l'image, { nom: [x, y] } ; `s.ajoute` : noms posés à la main { texte, p: [lon, lat], genre } ; `s.retire` : noms à taire.
 */
export function poseNoms(carte, svg, s) {
  if (s.noms === false) return;
  const c = COULEURS[s.theme];
  const [L, H] = [s.l, s.h];
  svg.setAttribute('width', L); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${L} ${H}`);
  const pris = (s.zones ?? []).map(([x, y, l, h]) => ({ x, y, l, h }));
  if (s.autour) for (const p of Object.values(s.reperes ?? {})) { const q = carte.project([p[0], p[1]]); pris.push({ x: q.x - s.autour, y: q.y - s.autour, l: 2 * s.autour, h: 2 * s.autour }); }
  // Les traces comptent comme des obstacles pour les noms.
  const surTrace = [];
  for (const g of Object.values(s.traces ?? {})) {
    const lignes = g.type === 'LineString' ? [g.coordinates] : [];
    for (const ligne of lignes) for (let i = 1; i < ligne.length; i += 1) {
      const [a, b] = [carte.project(ligne[i - 1]), carte.project(ligne[i])]; const n = Math.min(60, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
      for (let k = 0; k <= n; k++) { const q = { x: a.x + ((b.x - a.x) * k) / (n || 1), y: a.y + ((b.y - a.y) * k) / (n || 1) }; if (q.x > -20 && q.x < L + 20 && q.y > -20 && q.y < H + 20) surTrace.push(q); }
    }
  }
  const genreDe = { ville: { t: 16, gras: 700, large: true, couleur: c.nom }, village: { t: 15, gras: 700, large: true, couleur: c.nom },
    hameau: { t: 12.5, gras: 600, large: false, couleur: c.second }, sommet: { t: 12, gras: 600, large: false, couleur: c.second },
    route: { t: 11.5, gras: 600, large: true, couleur: c.second }, rue: { t: 12.5, gras: 600, large: false, couleur: c.nom }, eau: { t: 12.5, gras: 500, large: false, couleur: c.eau } };
  const candidats = [];
  const vu = new Set();
  const ajoute = (texte, p, genre, rang, decales) => {
    if (!texte || !p || (s.retire ?? []).includes(texte)) return;
    candidats.push({ texte, p, genre, rang, decales });
  };
  for (const n of s.ajoute ?? []) ajoute(n.texte, n.p, n.genre ?? 'village', -1, n.d ? [n.d] : undefined);
  const lit = (couche) => carte.querySourceFeatures('plan', { sourceLayer: couche });
  // Les crêtes et falaises sont des lignes : seuls les points portent un nom ici.
  const point = (f) => ({ Point: f.geometry.coordinates, MultiPoint: f.geometry.coordinates[0] })[f.geometry.type];
  if (s.noms !== 'main') {
    for (const f of lit('place')) {
      const k = f.properties.class; const nom = f.properties['name:fr'] ?? f.properties['name:latin'] ?? f.properties.name;
      const genre = { city: 'ville', town: 'ville', village: 'village', hamlet: 'hameau', suburb: 'hameau', neighbourhood: 'hameau' }[k];
      if (!genre || vu.has(nom) || (s.noms === 'villes' && genre === 'hameau')) continue;
      vu.add(nom);
      const fixe = s.poses?.[nom]; const rang = fixe ? -1 : { ville: 0, village: 1, hameau: 4 }[genre];
      if (fixe) candidats.push({ texte: nom, ecran: { x: fixe[0], y: fixe[1] }, genre, rang, decales: [[0, 0]] }); else ajoute(nom, point(f), genre, rang);
    }
    if (s.noms !== 'villes') {
      for (const f of lit('mountain_peak')) {
        const nom = f.properties['name:fr'] ?? f.properties.name; if (!nom || vu.has(nom)) continue; vu.add(nom);
        ajoute(nom, point(f), 'sommet', 5);
      }
      const parNom = new Map();
      for (const f of lit('transportation_name')) {
        const p = f.properties;
        const nom = s.noms === 'rues' ? (p['name:fr'] ?? p.name ?? p.ref) : p.ref;
        if (!nom || (s.retire ?? []).includes(nom) || (s.noms === 'routes' && ['minor', 'service', 'path', 'track'].includes(p.class))) continue;
        const lignes = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];
        for (const l of lignes) {
          const pts = l.map((q) => carte.project(q)).filter((q) => q.x > 10 && q.x < L - 10 && q.y > 10 && q.y < H - 10);
          if (pts.length < 2) continue;
          let long = 0; for (let i = 1; i < pts.length; i++) long += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
          if (!parNom.has(nom) || parNom.get(nom).long < long) parNom.set(nom, { long, pts, classe: p.class });
        }
      }
      const rangs = { motorway: 2, trunk: 2, primary: 2, secondary: 3, tertiary: 3 };
      for (const [nom, { long, pts, classe }] of parNom) {
        if (long < (s.longueurMin ?? 60)) continue;
        const milieu = pts[Math.floor(pts.length / 2)];
        candidats.push({ texte: nom.replace(/^([A-Z]) ?(\d+)$/, '$1 $2'), ecran: milieu, genre: s.noms === 'rues' ? 'rue' : 'route', rang: rangs[classe] ?? 6 - Math.min(1, long / 400) });
      }
    }
  }
  candidats.sort((a, b) => a.rang - b.rang);
  const noeuds = [];
  let restants = s.maxNoms ?? 40;
  for (const n of candidats) {
    if (!restants) break;
    const g = genreDe[n.genre]; const q = n.ecran ?? carte.project(n.p);
    if (q.x < 0 || q.x > L || q.y < 0 || q.y > H) continue;
    const t = g.t * (s.tailleNoms ?? 1) * (n.genre === 'ville' && s.villesGrandes ? 1.15 : 1);
    const mots = n.texte.length > 15 && n.texte.includes('-') && (n.genre === 'ville' || n.genre === 'village') ? coupe(n.texte) : [n.texte];
    const l = Math.max(...mots.map((m) => mesure(m, t, g.gras, g.large))); const h = mots.length * t * 1.15;
    const essais = n.decales ?? (n.genre === 'route' || n.genre === 'rue' ? [[0, 0], [0, -16], [0, 16], [26, 0], [-26, 0]]
      : [[0, 0], [0, -20], [0, 20], [l / 2 + 12, 0], [-l / 2 - 12, 0], [0, -34], [0, 34], [l / 2 + 22, 14], [-l / 2 - 22, 14], [l / 2 + 22, -16], [-l / 2 - 22, -16]]);
    for (const [dx, dy] of essais) {
      const b = { x: q.x + dx - l / 2, y: q.y + dy - h / 2, l, h };
      if (b.x < 6 || b.y < 6 || b.x + b.l > L - 6 || b.y + b.h > H - 6) continue;
      if (pris.some((p) => seCroisent(b, p, 5))) continue;
      if (!n.decales && surTrace.some((p) => p.x > b.x - 6 && p.x < b.x + b.l + 6 && p.y > b.y - 5 && p.y < b.y + b.h + 5)) continue;
      pris.push(b); restants -= 1;
      const texte = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      texte.setAttribute('text-anchor', 'middle'); texte.setAttribute('fill', g.couleur); texte.setAttribute('stroke', c.contour);
      texte.setAttribute('stroke-width', s.theme === 'soleil' ? 4 : 3.2); texte.setAttribute('stroke-linejoin', 'round');
      texte.style.cssText = `font: ${s.theme === 'soleil' ? 800 : g.gras} ${t}px Archivo; font-stretch: ${g.large ? 112.5 : 100}%; paint-order: stroke`;
      mots.forEach((m, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); e.setAttribute('x', b.x + l / 2); e.setAttribute('y', b.y + t * (0.93 + i * 1.12)); e.textContent = m; texte.append(e); });
      noeuds.push(texte); break;
    }
  }
  svg.replaceChildren(...noeuds.reverse());
}
/** Coupe un nom long au trait d'union le plus proche du milieu. */
function coupe(t) {
  const traits = [...t.matchAll(/-/g)].map((m) => m.index); const i = traits.sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0];
  return [t.slice(0, i + 1), t.slice(i + 1)];
}
