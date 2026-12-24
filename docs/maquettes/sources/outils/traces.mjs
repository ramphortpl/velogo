// Les tracés (vrais itinéraires de brouter.de) et ce qu'on en tire : distances, profils, vignettes.
import fs from 'node:fs';
import path from 'node:path';
import { SOURCES } from './navigateur.mjs';

const R = 6371008.8; const RAD = Math.PI / 180;
export function metres(a, b) {
  const x = (b[0] - a[0]) * RAD * Math.cos(((a[1] + b[1]) / 2) * RAD); const y = (b[1] - a[1]) * RAD;
  return Math.hypot(x, y) * R;
}
const memoire = new Map();
export function trace(nom) {
  if (memoire.has(nom)) return memoire.get(nom);
  const t = JSON.parse(fs.readFileSync(path.join(SOURCES, 'traces', nom + '.json'), 'utf8'));
  t.cumul = [0];
  for (let i = 1; i < t.points.length; i++) t.cumul.push(t.cumul[i - 1] + metres(t.points[i - 1], t.points[i]));
  t.total = t.cumul.at(-1);
  t.altitudes = lisse(t, 260);
  memoire.set(nom, t);
  return t;
}
/** Le point situé à `m` mètres du départ. */
export function pointA(t, m) {
  const v = Math.max(0, Math.min(t.total, m));
  let i = t.cumul.findIndex((c) => c >= v); if (i < 1) i = 1;
  const f = (v - t.cumul[i - 1]) / (t.cumul[i] - t.cumul[i - 1] || 1); const [a, b] = [t.points[i - 1], t.points[i]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
/** Un morceau de tracé, de `de` à `a` mètres, en GeoJSON. */
export function morceau(t, de = 0, a = t.total) {
  const milieu = t.points.filter((_, i) => t.cumul[i] > de && t.cumul[i] < a);
  return { type: 'LineString', coordinates: [pointA(t, de), ...milieu, pointA(t, a)].map((p) => [p[0], p[1]]) };
}
export function cap(t, m, long = 25) {
  const [a, b] = [pointA(t, m - long / 2), pointA(t, m + long / 2)];
  return (Math.atan2((b[0] - a[0]) * Math.cos(a[1] * RAD), b[1] - a[1]) / RAD + 360) % 360;
}
/** Altitudes lissées, tous les 20 m : le relief SRTM est en marches d'escalier. */
function lisse(t, largeur) {
  const pas = 20; const n = Math.max(2, Math.round(t.total / pas)); const brut = [];
  let i = 1;
  for (let k = 0; k <= n; k++) {
    const m = (k / n) * t.total; while (i < t.cumul.length - 1 && t.cumul[i] < m) i++;
    const f = (m - t.cumul[i - 1]) / (t.cumul[i] - t.cumul[i - 1] || 1);
    brut.push(t.points[i - 1][2] + (t.points[i][2] - t.points[i - 1][2]) * f);
  }
  let v = brut; const demi = Math.max(1, Math.round(largeur / pas / 2));
  for (let passe = 0; passe < 2; passe++) v = v.map((_, k) => { let s = 0; let c = 0; for (let j = Math.max(0, k - demi); j <= Math.min(v.length - 1, k + demi); j++) { s += v[j]; c++; } return s / c; });
  return v;
}
export function altitudeA(t, m) {
  const x = Math.max(0, Math.min(1, m / t.total)) * (t.altitudes.length - 1); const i = Math.floor(x);
  return t.altitudes[i] + ((t.altitudes[i + 1] ?? t.altitudes[i]) - t.altitudes[i]) * (x - i);
}
/**
 * Le profil, de `de` à `a` mètres, dans un cadre de `l` × `h` dp. Hauteur : 3,2 × √(écart), 9 m d'écart au minimum
 * (docs/STYLE.md), sauf si `plein` demande toute la hauteur. Rend la ligne et la surface fermée en bas.
 */
export function profil(t, l, h, { de = 0, a = t.total, plein = false, bas = 8, haut = 6, pas = 2, base } = {}) {
  const n = Math.round(l / pas); const alt = Array.from({ length: n + 1 }, (_, i) => altitudeA(t, de + ((a - de) * i) / n));
  const min = Math.min(...alt); const max = Math.max(...alt); const ecart = Math.max(9, max - min);
  const taille = plein ? h - bas - haut : Math.min(h - bas - haut, 3.2 * Math.sqrt(ecart));
  const y = (v) => Math.round((h - bas - ((v - min) / ecart) * taille) * 10) / 10;
  const pts = alt.map((v, i) => [Math.round(((i * l) / n) * 10) / 10, y(v)]);
  const ligne = 'M' + pts.map((p) => p.join(' ')).join('L');
  return { ligne, surface: `${ligne}L${l} ${base ?? h}L0 ${base ?? h}Z`, min, max, y, pts, x: (m) => ((m - de) / (a - de)) * l };
}
/** Le dessin du tracé seul, pour une vignette carrée. */
export function vignette(t, cote = 64, marge = 11) {
  const xs = t.points.map((p) => p[0] * Math.cos(43.74 * RAD)); const ys = t.points.map((p) => -p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const e = (cote - 2 * marge) / Math.max(x1 - x0, y1 - y0); const dx = (cote - (x1 - x0) * e) / 2; const dy = (cote - (y1 - y0) * e) / 2;
  const sortie = []; let dernier;
  t.points.forEach((_, i) => {
    const p = [(xs[i] - x0) * e + dx, (ys[i] - y0) * e + dy];
    if (!dernier || Math.hypot(p[0] - dernier[0], p[1] - dernier[1]) > 0.9) { sortie.push(p.map((v) => Math.round(v * 10) / 10).join(' ')); dernier = p; }
  });
  return 'M' + sortie.join('L');
}
export function emprise(...lignes) {
  const pts = lignes.flatMap((l) => l.coordinates ?? l.points ?? l);
  return [[Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))], [Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))]];
}
/** La trace, arrêtée au bout de `a` mètres. */
export function coupee(t, a) { return { ...t, points: t.points.filter((_, i) => t.cumul[i] <= a) }; }
/**
 * Des vitesses vraisemblables le long d'une trace, tous les 20 m : un cycliste de 85 kg à 140 W selon la pente,
 * puis chaque tranche de 5 km ramenée à la moyenne annoncée. Jamais plus que `max`.
 */
export function vitesses(t, moyennes, max) {
  const n = t.altitudes.length; const pas = t.total / (n - 1);
  const allure = (pente) => { let [a, b] = [1, 22]; for (let i = 0; i < 30; i++) { const v = (a + b) / 2; if (v * 85 * 9.81 * (pente + 0.006) + 0.24 * v ** 3 > 140) b = v; else a = v; } return a * 3.6; };
  let v = t.altitudes.map((_, i) => { const [a, b] = [Math.max(0, i - 6), Math.min(n - 1, i + 6)]; return allure((t.altitudes[b] - t.altitudes[a]) / ((b - a) * pas)); });
  const tranche = (i) => Math.min(moyennes.length - 1, Math.floor((i * pas) / 5000));
  const doux = (w, k) => w.map((_, i) => { const m = w.slice(Math.max(0, i - k), i + k + 1); return m.reduce((s, x) => s + x, 0) / m.length; });
  v = doux(doux(v.map((x) => Math.min(max, x)), 9), 7);
  for (let passe = 0; passe < 6; passe++) {
    const facteurs = moyennes.map((m, k) => { const duree = v.reduce((s, x, i) => (tranche(i) === k ? s + 1 / x : s), 0); const nb = v.filter((_, i) => tranche(i) === k).length; return m / (nb / duree); });
    v = v.map((x, i) => { const p = (i * pas) / 5000 - 0.5; const a = Math.max(0, Math.min(moyennes.length - 1, Math.floor(p))); const b = Math.min(moyennes.length - 1, a + 1); const f = Math.max(0, Math.min(1, p - a)); return Math.min(max, x * (facteurs[a] * (1 - f) + facteurs[b] * f)); });
  }
  return v;
}
