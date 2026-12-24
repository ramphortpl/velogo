# Style de VeloGo

Retenu le 24/12/2026, sur images. Ce document et les images de `docs/maquettes/` font foi pour l'apparence ; le
[cahier des charges](CAHIER_DES_CHARGES.md) fait foi pour ce que fait l'appli.

## L'idée

Une appli rangée comme Strava (un fil de sorties, cinq onglets, un gros bouton pour rouler), aux couleurs du logo.

**Sa signature est la route rose du logo.** Elle dessine la trace sur la carte et, en bas de chaque carte, le vrai profil
d'altitude de la sortie. La même route court sur la montagne des écrans « Communauté » et « Moi ».

![Accueil, fil de la communauté, classement et écran de sortie](maquettes/apercu.webp)

## Couleurs

| Rôle | Clair | Sombre |
| --- | --- | --- |
| Fond, entre les blocs | `#E2EBE6` | `#000000` |
| Bloc | `#FFFFFF` | `#0D211B` |
| Bouton posé sur une carte | `#FFFFFF` | `#1D3A31` |
| Fond doux (case, vignette) | `#EDF5F1` | `#17312A` |
| Texte | `#06231B` | `#EEF8F3` |
| Texte secondaire | `#51635B` | `#9FB8AE` |
| Filet | `#D8E4DE` | `#21392F` |
| Vert vif du logo | `#01CD95` | `#01CD95` |
| Texte sur le vert vif | `#04221A` | `#04221A` |
| Vert foncé du logo : barres, bouton secondaire | `#014A38` | `#EEF8F3` |
| Rose du logo : la route | `#E70180` | `#FF3FA6` |
| Rose du bouton « Terminer », texte blanc | `#E5017F` | `#E5017F` |
| Bleu : l'itinéraire à suivre | `#1565C0` | `#5AA5F5` |
| Jaune du maillot | `#FFD400` | `#FFD400` |
| Montagnes, de la plus lointaine à la plus proche | `#02B283` `#038F6B` `#036A50` `#014A38` `#01301F` | `#07402F` `#07593F` `#057D59` `#02A578` `#01CD95` |
| Ciel des montagnes | `#01CD95` | `#06291F` |

Ce que chaque couleur veut dire :

- **Vert vif** : agir (« Démarrer », « Je viens »), l'onglet « Rouler », le jour en cours, ma ligne du classement.
- **Rose** : la route que j'ai faite (trace et profil), « Terminer », la pente qui monte. Jamais en décoration.
- **Bleu** : la route à suivre (itinéraire, sortie prévue) et la pluie.
- **Jaune** : le maillot de la distance, et rien d'autre dans toute l'appli. C'est ce qui le fait ressortir.
- **Ambre** : ce qui demande attention. **Rouge** : les erreurs et la pointe nord de la boussole.

Contrastes mesurés : 4,5 au moins pour les textes, 3 pour les grands chiffres. Le rose et le vert vif ne portent jamais de
petit texte sur fond blanc : le vert vif n'y atteint que 2.

## Lettres

Une seule police, **Archivo** (licence OFL), pour les textes et les chiffres : un fichier variable, embarqué dans l'appli
(graisse de 100 à 900, largeur de 62 à 125). « Élargi » veut dire largeur 112. Android 8 sait régler ces deux axes. Tailles
en sp.

| Usage | Graisse | Taille / ligne |
| --- | --- | --- |
| Vitesse, en selle | 900 | 168 / 168 |
| Chiffre d'un écran (semaine, année ; distance d'une sortie) | 800 élargi | 64 / 66 ; 82 / 84 |
| Distance et durée, en selle | 800 élargi | 46 / 50 |
| Distance dans une carte de sortie | 800 élargi | 42 / 44 |
| Autres chiffres en selle | 800 | 34 / 39 |
| Titre d'écran | 800 élargi | 28 / 34 |
| Titre de sortie, titre de partie | 800 | 21 / 26 |
| Chiffre secondaire | 700 | 19 / 24 ; 23 / 28 dans le détail |
| Nom, ligne importante | 700 | 16 / 21 |
| Texte | 400 à 500 | 15 / 21 |
| Légende | 400 | 14 / 19 |
| Libellé au-dessus d'un chiffre | 500 | 13 / 17 |
| Onglet | 500, 700 si ouvert, largeur 87 | 12 / 15 |

Chiffres à chasse fixe (`tnum`) partout où ils changent ou s'alignent. L'unité est plus petite que le chiffre, collée à lui.

## Formes et espaces

- Des blocs pleine largeur, sans arrondi, séparés par 10 dp de fond. Marge de 16 dp dans un bloc.
- Un seul rayon, 8 dp, pour les boutons, les champs et ce qui flotte sur une carte (6 dp pour la case à cocher).
- Une ombre légère seulement sous ce qui flotte sur une carte.
- Le carré plein vert vif ne sert qu'aux dates et aux records.
- Hauteurs : « Démarrer » 78 dp, bouton principal 58, bouton secondaire 52 ; en selle, 92. Zone de touche : 48 au moins.
- Barre du bas : cinq cases égales de 64 dp. « Rouler » est une case pleine, vert vif, du bord haut au bord bas ; ouverte,
  elle porte une barre de 30 × 4 dp. Pas de bouton rond qui dépasse.
- Icônes Material Symbols, dessin « Rounded », graisse 500, 24 dp ; pleines pour l'onglet ouvert.

## La signature

- La carte d'une sortie fait 300 dp de haut, d'un bord à l'autre. Le bloc blanc qui suit remonte sur elle, et son bord
  supérieur est le profil d'altitude de la sortie, souligné d'un trait rose de 3,4 dp.
- Hauteur du profil : `3,2 × √(altitude max − altitude min)`, en dp et en mètres, avec 9 m d'écart au minimum. Une sortie
  en plaine (30 m) garde une forme de 18 dp, une montée de 400 m en fait 64.
- La trace est rose, bordée de blanc en clair et de `#0A1712` en sombre. Elle ne passe jamais sous le profil : le cadrage
  de la carte lui laisse 74 dp en bas.
- Pour un itinéraire ou une sortie prévue, le même dessin en bleu.
- En selle, le profil déjà parcouru forme le haut du bandeau « Distance, Durée ».
- Montagnes : les crêtes vues du lieu de rendez-vous, calculées sur le relief, en cinq bandes. La route rose court sur la
  plus proche. À essayer au jalon 11 ; repli prévu : le profil de l'itinéraire.

## Dessins

Dans `docs/maquettes/dessins/`, faits pour VeloGo :

- `sonnette.svg` et `sonnette-active.svg` : « Dring », la façon de dire bravo.
- `maillot-distance.svg` (jaune), `maillot-montee.svg` (chevrons roses), `maillot-regularite.svg` (bandes vertes).
- `casque-1.svg` à `casque-8.svg` : les portraits proposés à qui ne met pas de photo.

## Écrans

| Écran | Images | L'œil va d'abord |
| --- | --- | --- |
| Accueil | [clair](maquettes/clair/1-accueil.webp), [sombre](maquettes/sombre/1-accueil.webp) | Les kilomètres de la semaine, puis la dernière sortie |
| Détail d'une sortie | [clair](maquettes/clair/2-detail-sortie.webp), [sombre](maquettes/sombre/2-detail-sortie.webp) | La trace, puis la distance |
| Moi | [clair](maquettes/clair/3-moi.webp), [sombre](maquettes/sombre/3-moi.webp) | Les kilomètres de l'année ; les réglages sont en haut à droite |
| Communauté, fil | [clair](maquettes/clair/4-communaute-fil.webp), [sombre](maquettes/sombre/4-communaute-fil.webp) | La sortie la plus récente d'un ami |
| Communauté, sorties | [clair](maquettes/clair/5-communaute-sorties.webp), [sombre](maquettes/sombre/5-communaute-sorties.webp) | La date, puis « Je viens » |
| Communauté, classement | [clair](maquettes/clair/6-communaute-classement.webp), [sombre](maquettes/sombre/6-communaute-classement.webp) | Les trois maillots, puis ma ligne |
| Communauté, première ouverture | [clair](maquettes/clair/7-communaute-premiere-ouverture.webp), [sombre](maquettes/sombre/7-communaute-premiere-ouverture.webp) | « Créer mon compte », avec « Continuer sans compte » |
| Rouler | [clair](maquettes/clair/8-rouler.webp), [sombre](maquettes/sombre/8-rouler.webp) | « Démarrer » |
| En selle | [clair](maquettes/clair/9-en-selle.webp), [sombre](maquettes/sombre/9-en-selle.webp) | La vitesse. L'icône de carte passe des chiffres à la carte |
| Itinéraires | [clair](maquettes/clair/10-itineraires.webp), [sombre](maquettes/sombre/10-itineraires.webp) | Le tracé, puis « Démarrer le guidage » |

Les images font 390 dp de large, au double de leur taille. Les noms, les sorties et les chiffres y sont inventés.

Pas encore dessinés, à faire au jalon 1 dans le même style : le guidage, les réglages, les statistiques, les segments, les
cartes hors ligne, le partage d'un itinéraire, les écrans vides, les erreurs, le thème « plein soleil », la tablette.

## Cartes

Couleurs du fond, à reprendre dans les styles du cahier des charges (4.3) :

| Élément | Clair | Sombre |
| --- | --- | --- |
| Terre, mer, côte | `#EDF1EE` `#BCE0E8` `#7FBAC6` | `#12241E` `#07222B` `#1F4A52` |
| Routes, leur bord, autoroutes | `#FFFFFF` `#C8D3CC` `#D2DCD4` | de `#294038` à `#51675D`, `#0A1712`, `#4C6158` |
| Bâtiments | `#D9E1DC` | `#1D322A` |
| Noms, leur contour | `#06231B` `#F6F9F7` | `#EEF8F3` `#0C1A15` |

La mention des sources reste visible, en haut à gauche, hors du tracé.

## Interdits

- L'orange, les icônes et les noms de Strava.
- Les mots « Maillot Jaune » dans l'appli, sa fiche ou ses images : c'est une marque du Tour de France. Le dessin d'un
  maillot jaune uni suffit, avec le mot « Distance ». Ni maillot à pois, ni maillot vert uni.
- Du jaune ailleurs que sur le maillot.
- Verre, dégradés, reflets, pilules, bouton rond flottant. Le logo a les siens : ils restent dans le logo.
- Le logo sur un fond sombre sans sa plaque claire.

## Crédits des images

Cartes : © les contributeurs d'OpenStreetMap (ODbL) et IGN ; relief : mission SRTM. Police Archivo : licence OFL. Icônes
Material Symbols : licence Apache 2.0.
