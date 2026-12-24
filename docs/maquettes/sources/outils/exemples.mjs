// Les deux tracés que montrent presque tous les écrans. Leurs chiffres, ceux des images retenues (1 à 10), sont écrits ici
// une seule fois ; ce qui s'en déduit est calculé, pour que deux écrans ne se contredisent jamais.
import { trace, altitudeA } from './traces.mjs';

export const virgule = (v, d = 1) => v.toFixed(d).replace('.', ',');

/** La boucle préparée dans « Itinéraires », puis suivie sur la route. */
export const BOUCLE = { t: trace('petite-boucle'), nom: 'Petite boucle par Èze', longueur: 12.7, montee: 310, duree: '45 min' };
/** La sortie du mercredi 23 décembre, par la Grande Corniche. */
export const CORNICHE = {
  t: trace('grande-corniche'), nom: 'Sortie du matin', quand: 'Mercredi 23 décembre 2026, 9:12 – 10:28',
  longueur: 26.2, montee: 468, bas: 88, haut: 483, enSelle: '1:12:01', avecArrets: '1:16:20', moyenne: '21,8', max: '49,0',
};
for (const x of [BOUCLE, CORNICHE]) x.km = virgule(x.longueur);
/** Les deux mêmes, en route : la sortie du 23 à 10:06, comme sur l'image 9 ; la boucle à 150 m d'un virage, à 9:56. */
export const EN_ROUTE = { heure: '10:06', metres: 19200, km: '19,2', duree: '52:35', vitesse: '14,3', pente: '4,4', montee: 349, altitude: 121, moyenne: '21,9', max: CORNICHE.max };
export const GUIDEE = { heure: '9:56', duree: '24:31', vitesse: '21,4', pente: '1,2', moyenne: '18,0', max: '41,2', reste: '13 min', arrivee: '10:09' };

/** La distance affichée à `m` mètres du départ, au prorata de celle de l'exemple. */
export const kmA = ({ t, longueur }, m) => virgule((m / t.total) * longueur);

/** La montée faite à `m` mètres du départ, au prorata de celle de l'exemple. Les creux de moins de 2 m ne comptent pas. */
export function monteeA({ t, montee }, m) {
  const cumul = (fin) => {
    let somme = 0; let repere = altitudeA(t, 0);
    for (let x = 20; x <= fin; x += 20) { const ecart = altitudeA(t, x) - repere; if (Math.abs(ecart) >= 2) { somme += Math.max(0, ecart); repere += ecart; } }
    return somme;
  };
  return Math.round((cumul(m) / cumul(t.total)) * montee);
}
