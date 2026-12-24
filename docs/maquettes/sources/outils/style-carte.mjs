// Le style de carte de VeloGo, aux couleurs de docs/STYLE.md, pour les tuiles d'OpenFreeMap et le relief de Mapterhorn.

export const CARTE = {
  clair: { terre: '#EDF1EE', mer: '#BCE0E8', cote: '#7FBAC6', bati: '#D9E1DC', route: '#FFFFFF', bord: '#C8D3CC',
    petite: '#FFFFFF', autoroute: '#D2DCD4', cyclable: '#038F6B', ombre: '#94A09A', lumiere: '#FFFFFF', relief: 0.34,
    rose: '#E70180', bleu: '#1565C0', fait: '#7C8B84', contour: '#FFFFFF', fleche: '#FFFFFF', flecheBord: '#06231B' },
  sombre: { terre: '#12241E', mer: '#07222B', cote: '#1F4A52', bati: '#1D322A', route: '#51675D', bord: '#0A1712',
    petite: '#294038', autoroute: '#4C6158', cyclable: '#02A578', ombre: '#050B08', lumiere: '#2B443A', relief: 0.5,
    rose: '#FF3FA6', bleu: '#5AA5F5', fait: '#7E9188', contour: '#0A1712', fleche: '#FFFFFF', flecheBord: '#0A1712' },
  // Plein soleil : noir sur blanc, sans relief ni bâtiments. Seule la route garde sa couleur.
  soleil: { terre: '#FFFFFF', mer: '#D4D4D4', cote: '#000000', bati: '#FFFFFF', route: '#FFFFFF', bord: '#000000',
    petite: '#FFFFFF', autoroute: '#FFFFFF', cyclable: '#000000', ombre: '#FFFFFF', lumiere: '#FFFFFF', relief: 0,
    rose: '#E70180', bleu: '#1565C0', fait: '#8A8A8A', contour: '#FFFFFF', fleche: '#FFFFFF', flecheBord: '#000000' },
};

const parZoom = (...paires) => ['interpolate', ['exponential', 1.5], ['zoom'], ...paires];
const classe = (...noms) => ['in', ['get', 'class'], ['literal', noms]];
const pasTunnel = ['!=', ['get', 'brunnel'], 'tunnel'];
const vraieEau = ['all', pasTunnel, ['!=', ['get', 'class'], 'swimming_pool']];

/** Les largeurs de route, en dp, du plus large au plus fin. */
const ROUTES = [
  { nom: 'service', filtre: classe('service', 'track'), l: [13, 0.5, 14, 1, 16, 4, 18, 11], bord: [13, 0.5, 16, 1.4], des: 13.2, couleur: 'petite' },
  { nom: 'petite', filtre: classe('minor', 'unclassified', 'residential', 'busway'), l: [12, 0.7, 13, 1.2, 14, 2, 16, 8, 18, 21], bord: [12, 0.7, 16, 1.6], des: 12, couleur: 'petite' },
  { nom: 'tertiaire', filtre: classe('tertiary'), l: [11, 1.1, 13, 2.4, 14, 3.4, 16, 10, 18, 25], bord: [11, 0.8, 16, 1.8], des: 11, couleur: 'route' },
  { nom: 'secondaire', filtre: classe('secondary'), l: [10, 1.2, 13, 2.9, 14, 4, 16, 12, 18, 29], bord: [10, 0.9, 16, 2], des: 10, couleur: 'route' },
  { nom: 'principale', filtre: classe('primary', 'trunk'), l: [9, 1.3, 13, 3.4, 14, 4.8, 16, 13, 18, 31], bord: [9, 1, 16, 2.2], des: 8, couleur: 'route' },
  { nom: 'autoroute', filtre: classe('motorway'), l: [6, 1, 11, 2.6, 13, 4.2, 14, 5.6, 16, 15, 18, 34], bord: [6, 0.8, 16, 2.4], des: 5, couleur: 'autoroute' },
];

/**
 * Le style complet. `traces` : { faite, aSuivre, parcourue, manoeuvre } en GeoJSON, chacune facultative.
 */
export function styleCarte(theme, { traces = {}, epaisseur = 1 } = {}) {
  const c = CARTE[theme];
  const soleil = theme === 'soleil';
  const geo = (g) => ({ type: 'geojson', data: g ?? { type: 'FeatureCollection', features: [] }, tolerance: 0.1 });
  const larg = (stops, fois = 1) => parZoom(...stops.map((v, i) => (i % 2 ? v * fois : v)));
  const couches = [
    { id: 'terre', type: 'background', paint: { 'background-color': c.terre } },
  ];
  if (c.relief) {
    couches.push({ id: 'relief', type: 'hillshade', source: 'relief', paint: {
      'hillshade-exaggeration': c.relief, 'hillshade-shadow-color': c.ombre, 'hillshade-highlight-color': c.lumiere,
      'hillshade-accent-color': c.ombre, 'hillshade-illumination-direction': 315 } });
  }
  couches.push(
    // Le trait de côte passe sous la mer : ses bords intérieurs, qui ne sont pas des rivages, disparaissent.
    { id: 'cote', type: 'line', source: 'plan', 'source-layer': 'water', filter: vraieEau, paint: { 'line-color': c.cote, 'line-width': soleil ? 3.4 : 2.6 } },
    { id: 'mer', type: 'fill', source: 'plan', 'source-layer': 'water', filter: vraieEau, paint: { 'fill-color': c.mer, 'fill-antialias': true } },
    { id: 'cours-d-eau', type: 'line', source: 'plan', 'source-layer': 'waterway', filter: pasTunnel, paint: { 'line-color': soleil ? '#9A9A9A' : c.mer, 'line-width': parZoom(11, 0.6, 16, 3) } },
  );
  couches.push({ id: 'frontieres', type: 'line', source: 'plan', 'source-layer': 'boundary', maxzoom: 9,
    filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], layout: { 'line-join': 'round' },
    paint: { 'line-color': c.fait, 'line-width': 1.2 } });
  if (!soleil) couches.push({ id: 'bati', type: 'fill', source: 'plan', 'source-layer': 'building', minzoom: 13, paint: { 'fill-color': c.bati } });
  const chemins = { id: 'chemins', type: 'line', source: 'plan', 'source-layer': 'transportation', minzoom: 13.5,
    filter: ['all', classe('path'), pasTunnel, ['!', ['in', ['get', 'subclass'], ['literal', ['cycleway', 'steps']]]]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': soleil ? '#6E6E6E' : c.bord, 'line-width': parZoom(13.5, 0.5, 16, 1.6, 18, 3) } };
  if (!soleil) couches.push(chemins);
  const visibles = ROUTES.filter((r) => !(soleil && r.nom === 'service'));
  // Sous un tunnel, la route continue en pâle, sans liseré.
  for (const r of visibles.filter((v) => !['service', 'petite'].includes(v.nom))) {
    couches.push({ id: `tunnel-${r.nom}`, type: 'line', source: 'plan', 'source-layer': 'transportation', minzoom: r.des,
      filter: ['all', r.filtre, ['==', ['get', 'brunnel'], 'tunnel']],
      paint: { 'line-color': soleil ? '#C4C4C4' : c.bord, 'line-opacity': soleil ? 1 : 0.55, 'line-width': larg(r.l, 0.8) } });
  }
  for (const passe of ['bord', 'route']) {
    for (const r of visibles) {
      const base = { id: `${passe}-${r.nom}`, type: 'line', source: 'plan', 'source-layer': 'transportation', minzoom: r.des,
        filter: ['all', r.filtre, pasTunnel], layout: { 'line-cap': 'round', 'line-join': 'round' } };
      if (passe === 'bord') {
        const bord = soleil ? r.bord.map((v, i) => (i % 2 ? v * 1.35 : v)) : r.bord;
        // Largeur du bord : la route, plus son liseré de chaque côté.
        const deuxFois = r.l.flatMap((v, i) => (i % 2 ? [v + 2 * aLaLoupe(bord, r.l[i - 1])] : [v]));
        couches.push({ ...base, paint: { 'line-color': c.bord, 'line-width': parZoom(...deuxFois) } });
      } else {
        couches.push({ ...base, paint: { 'line-color': c[r.couleur], 'line-width': larg(r.l) } });
      }
    }
  }
  couches.push(
    { id: 'train', type: 'line', source: 'plan', 'source-layer': 'transportation', minzoom: 13, filter: ['all', classe('rail'), pasTunnel],
      paint: { 'line-color': soleil ? '#6E6E6E' : c.bord, 'line-width': parZoom(13, 0.7, 17, 2.4) } },
    { id: 'cyclable', type: 'line', source: 'plan', 'source-layer': 'transportation', minzoom: 11,
      filter: ['all', pasTunnel, ['==', ['get', 'subclass'], 'cycleway']], layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': c.cyclable, 'line-width': parZoom(11, 0.9, 14, 1.9, 17, 5) } },
  );
  const trait = (id, source, couleur, l, bord, couleurBord = c.contour) => [
    { id: `${id}-bord`, type: 'line', source, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': couleurBord, 'line-width': (l + bord * 2) * epaisseur } },
    { id, type: 'line', source, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': couleur, 'line-width': l * epaisseur } },
  ];
  if (traces.secondaire) couches.push(...trait('secondaire', 'secondaire', c.fait, 3, 1.4));
  if (traces.parcourue) couches.push(...trait('parcourue', 'parcourue', c.fait, 4.3, 1.7));
  if (traces.aSuivre) couches.push(...trait('a-suivre', 'aSuivre', c.bleu, 4.3, 1.7));
  if (traces.faite) couches.push(...trait('faite', 'faite', c.rose, 4.3, 1.7));
  if (traces.manoeuvre) couches.push(...trait('manoeuvre', 'manoeuvre', c.fleche, 3.1, 0.9, c.flecheBord));
  if (traces.pointe) couches.push(
    { id: 'pointe-bord', type: 'line', source: 'pointe', layout: { 'line-join': 'round' }, paint: { 'line-color': c.flecheBord, 'line-width': 1.8 * epaisseur } },
    { id: 'pointe', type: 'fill', source: 'pointe', paint: { 'fill-color': c.fleche } },
    // Un court trait blanc fond la tige et la pointe en une seule flèche.
    { id: 'tige', type: 'line', source: 'tige', layout: { 'line-cap': 'butt' }, paint: { 'line-color': c.fleche, 'line-width': 3.1 * epaisseur } });
  return {
    version: 8,
    sources: {
      plan: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      relief: { type: 'raster-dem', tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, maxzoom: 11 },
      ...Object.fromEntries(['parcourue', 'aSuivre', 'faite', 'secondaire', 'manoeuvre', 'pointe', 'tige'].map((n) => [n, geo(traces[n])])),
    },
    layers: couches,
  };
}

/** Valeur d'une suite « zoom, largeur » à un zoom donné, en ligne droite entre deux paliers. */
function aLaLoupe(paliers, zoom) {
  if (zoom <= paliers[0]) return paliers[1];
  for (let i = 2; i < paliers.length; i += 2) {
    if (zoom <= paliers[i]) {
      const t = (zoom - paliers[i - 2]) / (paliers[i] - paliers[i - 2]);
      return paliers[i - 1] + t * (paliers[i + 1] - paliers[i - 1]);
    }
  }
  return paliers.at(-1);
}
