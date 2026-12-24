# Style de VeloGo

Le style a été retenu le 24/12/2026, sur les images 1 à 10. Les autres écrans, de 11 à 52, ont été dessinés au jalon 1 : ils
sont **à valider**. Ensuite, ce document et les images de `docs/maquettes/` font foi pour l'apparence ; le
[cahier des charges](CAHIER_DES_CHARGES.md) fait foi pour ce que fait l'appli.

## L'idée

Une appli rangée comme Strava (un fil de sorties, des onglets en bas, un gros bouton pour rouler), aux couleurs du logo.
Quatre onglets dans la version 1.0, cinq avec la communauté, au jalon 11.

**Sa signature est la route rose du logo.** Elle dessine la trace sur la carte et, en bas de chaque carte, le vrai profil
d'altitude de la sortie. La même route court sur la montagne des écrans « Communauté » et « Moi ».

![Accueil, fil de la communauté, classement et écran de sortie](maquettes/apercu.webp)

## Couleurs

| Rôle | Clair | Sombre | Plein soleil |
| --- | --- | --- | --- |
| Fond, entre les blocs | `#E2EBE6` | `#000000` | `#FFFFFF` |
| Bloc | `#FFFFFF` | `#0D211B` | `#FFFFFF` |
| Bouton posé sur une carte | `#FFFFFF` | `#1D3A31` | `#FFFFFF`, cerné de noir |
| Fond doux (case, vignette) | `#EDF5F1` | `#17312A` | |
| Texte | `#06231B` | `#EEF8F3` | `#000000` |
| Texte secondaire | `#51635B` | `#9FB8AE` | `#000000` |
| Filet | `#D8E4DE` | `#21392F` | `#000000` |
| Vert vif du logo | `#01CD95` | `#01CD95` | |
| Texte sur le vert vif | `#04221A` | `#04221A` | |
| Vert foncé du logo : barres, bouton secondaire | `#014A38` | `#EEF8F3` | `#000000` |
| Bandeau de guidage, texte blanc | `#014A38` | `#014A38` | `#FFFFFF`, texte noir |
| Rose du logo : la route | `#E70180` | `#FF3FA6` | `#E70180` |
| Rose du bouton « Terminer », texte blanc | `#E5017F` | `#E5017F` | `#E5017F` |
| Bleu : l'itinéraire à suivre | `#1565C0` | `#5AA5F5` | `#1565C0` |
| Partie de l'itinéraire déjà faite | `#7C8B84` | `#7E9188` | `#8A8A8A` |
| Ambre, en aplat, texte `#1F1300` | `#FFA91F` | `#FFA91F` | `#000000`, texte blanc |
| Ambre, en texte ou en icône | `#965800` | `#FFB648` | `#000000` |
| Rouge, en texte ou en icône | `#C4221B` | `#FF8F84` | `#000000` |
| Rouge de la pointe nord | `#C4221B` | `#FF5C4D` | `#000000` |
| Vert en texte : point du GPS, action d'une fenêtre | `#0A7A4A` | `#01CD95` | `#000000` |
| Ma position et les ronds posés sur un tracé, cernés de blanc | `#014A38`, cœur `#01CD95` | les mêmes | `#000000`, cœur `#FFFFFF` |
| Voile sous une feuille ou une fenêtre | `#04140E` à 52 % | `#000000` à 62 % | |
| Jaune du maillot | `#FFD400` | `#FFD400` | |
| Montagnes, de la plus lointaine à la plus proche | `#02B283` `#038F6B` `#036A50` `#014A38` `#01301F` | `#07402F` `#07593F` `#057D59` `#02A578` `#01CD95` | |
| Ciel des montagnes | `#01CD95` | `#06291F` | |

Toutes les valeurs, jusqu'aux plus petites, sont dans `docs/maquettes/sources/outils/style.css`.

Ce que chaque couleur veut dire :

- **Vert vif** : agir (« Démarrer », « Je viens »), l'onglet « Rouler », le jour en cours, ma ligne du classement. Sur tout le
  fond, il dit que la sortie s'enregistre.
- **Rose** : la route que j'ai faite (trace et profil), « Terminer », la pente qui monte. Jamais en décoration.
- **Bleu** : la route à suivre (itinéraire, sortie prévue) et la pluie.
- **Jaune** : le maillot de la distance, et rien d'autre dans toute l'appli. C'est ce qui le fait ressortir.
- **Ambre** : ce qui demande attention. **Rouge** : les erreurs, ce qui efface (« Supprimer ») et la pointe nord de la boussole.

Contrastes mesurés : 4,5 au moins pour les textes, 3 pour les grands chiffres. Le rose et le vert vif ne portent jamais de
petit texte sur fond blanc : le vert vif n'y atteint que 2.

## Lettres

Une seule police, **Archivo** (licence OFL), pour les textes et les chiffres : un fichier variable, embarqué dans l'appli
(graisse de 100 à 900, largeur de 62 à 125). « Élargi » veut dire largeur 112. Android 8 sait régler ces deux axes. Tailles
en sp.

| Usage | Graisse | Taille / ligne |
| --- | --- | --- |
| Vitesse, en selle ; en guidage, côté chiffres | 900 | 168 / 168 ; 122 / 122 |
| Distance d'une sortie, dans sa page | 800 élargi | 82 / 84 |
| Chiffre d'un écran (semaine, année, record d'un segment) | 800 élargi | 64 / 66 |
| Vitesse, quand la carte est affichée ; « km/h » passe au-dessus | 900 | 56 / 52 |
| Chiffre d'un panneau (distance d'un itinéraire) | 800 élargi | 50 / 54 |
| Distance du prochain virage ; en guidage, côté chiffres | 800 élargi | 48 / 54 ; 42 / 46 |
| Distance et durée, en selle | 800 élargi | 46 / 50 |
| Distance dans une carte de sortie | 800 élargi | 42 / 44 |
| « Arrivée » ; « Hors itinéraire » | 800 élargi | 40 / 54 ; 29 / 33 |
| Autres chiffres en selle ; distance et durée, sous la carte | 800 | 34 / 39 ; 27 / 33 |
| « Démarrer » | 800 élargi | 30 / 36 |
| Titre d'un onglet ; d'une page, à côté de la flèche de retour | 800 élargi | 28 / 34 ; 24 / 30 |
| Titre d'une sortie ou d'un segment, dans sa page | 800 | 27 / 33 |
| « EN PAUSE », « À L'ARRÊT », « Pause », « Reprendre » | 800 | 25 à 26 / 32 |
| Titre de partie, sortie dans une liste, « Terminer », rue du prochain virage | 800 ; 700 pour la rue | 21 / 26 |
| Chiffre secondaire | 700 | 19 / 24 ; 23 / 28 dans le détail |
| Bouton principal ; bouton secondaire | 800 ; 700 | 19 / 24 ; 16 / 21 |
| Haut des écrans où l'on roule, reste du trajet, valeur d'un champ | 600 à 700 | 17 / 22 |
| Nom, ligne importante | 700 | 16 / 21 |
| Texte ; dans une feuille ou une fenêtre | 400 à 500 | 15 / 21 ; 16 / 23 |
| Légende | 400 | 14 / 19 |
| Libellé au-dessus d'un chiffre ; en selle | 500 ; 600 | 13 / 17 ; 14 / 18 |
| Onglet | 500, 700 si ouvert, largeur 87 | 12 / 15 |
| Mention des sources, sur une carte | 500 | 11 / 14 |

Sur une tablette, on roule avec des chiffres plus grands : vitesse 300, et 132 en guidage ; prochain virage 72 ; distance et durée
64 ; cases 52, et 38 en guidage. L'affiche (28) est une image : ses lettres ont leurs propres tailles.

Chiffres à chasse fixe (`tnum`) partout où ils changent ou s'alignent. L'unité est plus petite que le chiffre, et ne passe
jamais seule à la ligne : espace insécable entre les deux, comme avant « ? » et dans les guillemets.

**Textes agrandis.** Jusqu'à 200 %, rien n'est coupé : la valeur passe sous le nom, les choix côte à côte s'empilent, une rangée se
plie, le panneau monte sur la carte et ses boutons se couchent, une page trop haute défile. Un graphique garde un repère sur
deux. S'arrêtent à 130 % : les écrans où l'on roule, les noms des onglets et ce qui est posé sur une carte. Android agrandit
déjà moins les grands chiffres : la vitesse ne bouge presque pas.

Essayé à 130 % sur les écrans 9, 11 à 16, 45 et 46, plein soleil compris, et à 200 % sur les autres écrans du téléphone. Pas
essayés : l'accueil et les itinéraires de la tablette (43, 44).

## Formes et espaces

- Des blocs pleine largeur, sans arrondi, séparés par 10 dp de fond. Marge de 16 dp dans un bloc.
- Un seul rayon, 8 dp, pour les boutons, les champs et ce qui flotte sur une carte (6 dp pour la case à cocher).
- Une ombre légère seulement sous ce qui flotte sur une carte.
- Le carré plein vert vif ne sert qu'aux dates, et aux records et segments d'une sortie.
- Quatre boutons : le principal, vert vif, un seul par écran ; le secondaire, vert foncé ; le simple, sans fond ; celui qui
  efface, à fond doux et texte rouge. Éteint, un bouton prend la couleur des filets, avec le texte secondaire, et l'écran dit ce
  qui manque (22, « Calcul de l'itinéraire… »).
- Hauteurs : « Démarrer » 78 dp, bouton principal 58, les autres 52, ou 48 dans une ligne ; en selle, 92, ou 82 sous une carte ;
  112 à 124 sur une tablette. Zone de touche : 48 au moins, 56 en roulant.
- Barre du bas : des cases égales de 64 dp, quatre dans la version 1.0, cinq au jalon 11. « Rouler » est une case pleine, vert
  vif, du bord haut au bord bas ; ouverte, elle porte une barre de 30 × 4 dp. Pas de bouton rond qui dépasse.
- Un menu ou un choix s'ouvre en feuille, depuis le bas (planche 42). Une fenêtre au milieu de l'écran ne sert qu'à une
  décision ; l'action proposée est à droite, en rouge si elle efface.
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

## En roulant

- « Pause » et « Terminer » restent en bas, sous le pouce, avec les chiffres comme avec la carte.
- **Le vert vif du fond dit que la sortie s'enregistre** ; en thème sombre, ce sont les chiffres verts sur noir. Il disparaît en
  pause, et en guidage sans enregistrer.
- Sous les cases, une ligne donne la météo du moment.
- **Guidage** : bandeau vert foncé en haut, avec le dessin du virage, sa distance et la rue. Sur la carte, la route à suivre
  est bleue, la partie faite grise, et une flèche blanche dessine le virage. La partie grise recouvre la trace rose, qui ne se
  voit donc que là où l'on a quitté la route (12).
- **Guidage sans enregistrer** (11) : « Guidage seul » en haut, un anneau à la place du rond plein, et un seul bouton en bas,
  « Enregistrer la sortie ».
- **Pente** : au-delà de 4 %, sa case se remplit de rose ; en dessous de −4 %, de la couleur du bandeau « Distance, Durée »
  (noir en plein soleil).
- **Pause** : « EN PAUSE » prend la place de « km/h », le fond perd son vert vif et « Reprendre » devient le grand bouton.
  « À L'ARRÊT », lui, garde le vert : la sortie repartira seule.

**Une alerte ne tient jamais à la seule couleur.**

- « Hors itinéraire » change trois choses à la fois : la couleur du bandeau, un triangle à la place du virage, un bord rayé. Il
  annonce un nouveau calcul, sauf pour un itinéraire enregistré ou un fichier GPX, jamais recalculés : il le dit alors (47).
- GPS perdu (9) : la vitesse et la pente s'écrivent « – », et un bandeau prend la place de la météo, sous les cases :
  « Recherche GPS : rien ne s'enregistre ».
- La pastille du GPS a trois dessins : un rond plein quand tout va bien, un anneau quand la position est approximative, une
  croix quand rien ne s'enregistre. Ses huit cas sont sur la page des composants (47).
- Une erreur s'écrit en toutes lettres, avec ce qu'on peut faire (planche 41).

## Plein soleil

- Ce réglage ne change que les écrans où l'on roule : 9, 11 à 16 et, sur une tablette, 45 et 46, qui ne sont pas dessinés dans ce
  thème. Les autres gardent le clair ou le sombre.
- Noir sur blanc, sans ombre. Les cases sont séparées par des traits noirs de 3 dp, « Pause » est cerné de 4 dp, ce qui flotte
  sur la carte de 2,5 dp.
- Seule la route garde ses couleurs (rose, bleu), avec « Terminer » et la pente qui monte.
- La carte perd son relief et ses bâtiments : routes blanches cernées de noir, mer grise.
- **L'alerte s'inverse** : le bandeau, blanc d'ordinaire, devient tout noir, à texte blanc, avec le triangle et un bord rayé
  noir et blanc.

## Sur une carte

| Bouton | Où |
| --- | --- |
| « Voir tout l'itinéraire » | Partout où un itinéraire est affiché |
| « Changer de fond de carte » et « Recentrer sur ma position » | Rouler (48), Itinéraires (22, 49, 44), la sortie sur la carte (15), le guidage (11 à 13, 46) |
| « Nord en haut » ou « Carte orientée dans le sens de la marche » | La sortie sur la carte (15). En guidage, la carte suit toujours la marche |
| « Annuler le dernier geste » et « Rétablir » | Un tracé qu'on dessine (22, 49, 44), pas un itinéraire rouvert |
| Grand « Recentrer » | En roulant, seulement quand on a déplacé la carte (47) |
| Boussole | Sous la météo, dès que la carte est tournée |

Les boutons sont en colonne, à droite : 48 dp, 60 en roulant, 64 en guidage sur une tablette. Quand un point est touché (24), ils
laissent la place à « Déplacer » et « Supprimer ».

La mention des sources reste visible sur chaque carte, hors du tracé et des boutons : en haut à gauche ou, sur une grande carte, en
bas à gauche. Un appui ouvre la page des droits.

| Fond | Mention |
| --- | --- |
| Plan | « © OpenMapTiles © OpenStreetMap, IGN » |
| CyclOSM | « © OpenStreetMap, CyclOSM » |
| Plan IGN, photos aériennes | « © IGN » |
| Vélo hors ligne | « Protomaps © OpenStreetMap, IGN » |
| Mapbox | Son logo, son bouton ⓘ, « © Mapbox », « © OpenStreetMap » et « Improve this map » : son kit les dessine lui-même, et rien ne les couvre |

Un itinéraire rouvert (49) ne se retouche pas. La croix le range et rend la carte à dessiner.

## Grand écran

À partir de 600 dp de large, dans toutes les orientations. Un téléphone, lui, reste en portrait.

- Les onglets passent à gauche, dans une colonne de 92 dp.
- Une liste garde sa largeur de téléphone (390 à 400 dp) ; la carte ou le détail occupe le reste. Sous 840 dp, une tablette
  tenue debout par exemple, un seul des deux à la fois.
- Les réglages, les listes seules et les pages de texte ne dépassent pas 600 dp, au milieu de l'écran.
- En selle, en paysage : la vitesse à gauche, les cases à droite, la météo du moment dessous. Debout, le rangement du téléphone.
- Guidage, en paysage : le bandeau et les chiffres à gauche, la carte à droite.

Les images 43 à 46 montrent le paysage, sur 1280 × 800 dp. Le portrait n'est pas dessiné.

## Dessins

Dans `docs/maquettes/dessins/`, faits pour VeloGo :

- `sonnette.svg` et `sonnette-active.svg` : « Dring », la façon de dire bravo.
- `maillot-distance.svg` (jaune), `maillot-montee.svg` (chevrons roses), `maillot-regularite.svg` (bandes vertes).
- `casque-1.svg` à `casque-8.svg` : les portraits proposés à qui ne met pas de photo.

## Les dix images retenues

Elles montrent l'appli avec la communauté (jalon 11). Pour la version 1.0, les écrans 48, 49, 30, 31 et 32 remplacent les 8, 10,
1, 2 et 3. Trois détails, décidés après elles, y manquent : la météo sous les cases (9), le fond rose de la pente au-delà de 4 %
(9), les trois boutons de la carte (10). La mention des sources y est incomplète.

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

## Écrans de la version 1.0

Dessinés au jalon 1, à valider. Chaque écran porte un numéro : il suffit de le citer pour demander un changement. Un appui sur
un aperçu l'agrandit ; les liens mènent aux images entières.

### Plein soleil

À regarder dehors, en plein écran : ces images ont la taille exacte de l'écran du Mi 9 Lite, 1080 × 2340 points.

![En selle, guidage, hors itinéraire, arrivée, carte et pause, en noir sur blanc](maquettes/apercus/plein-soleil.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 9 | En selle | [plein soleil](maquettes/plein-soleil/9-en-selle.webp) | La vitesse, puis la pente |
| 9 | En selle, GPS perdu | [plein soleil](maquettes/plein-soleil/9-gps-perdu.webp) | Le bandeau noir, sous les cases |
| 11 | Guidage | [plein soleil](maquettes/plein-soleil/11-guidage.webp) | Le virage et sa distance |
| 12 | Hors itinéraire | [plein soleil](maquettes/plein-soleil/12-hors-itineraire.webp) | Le bandeau noir |
| 13 | Arrivée | [plein soleil](maquettes/plein-soleil/13-arrivee.webp) | « Arrivée », puis « Terminer » |
| 14 | Guidage, côté chiffres | [plein soleil](maquettes/plein-soleil/14-guidage-chiffres.webp) | La vitesse, puis le virage |
| 15 | La sortie sur la carte | [plein soleil](maquettes/plein-soleil/15-sortie-sur-la-carte.webp) | La flèche noire, au bout de la route rose |
| 16 | En pause | [plein soleil](maquettes/plein-soleil/16-en-pause.webp) | « EN PAUSE », puis « Reprendre » |
| 16 | À l'arrêt | [plein soleil](maquettes/plein-soleil/16-a-l-arret.webp) | « À L'ARRÊT » |

### Au lancement

![Écran de démarrage, première ouverture et Rouler](maquettes/apercus/lancement.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 51 | Écran de démarrage | [clair](maquettes/clair/51-demarrage.webp), le même en sombre | Le logo, seul |
| 17 | Première ouverture | [clair](maquettes/clair/17-premiere-ouverture.webp), [sombre](maquettes/sombre/17-premiere-ouverture.webp) | « Où es-tu ? », puis « Autoriser la position » |
| 48 | Rouler, quatre onglets | [clair](maquettes/clair/48-rouler.webp), [sombre](maquettes/sombre/48-rouler.webp) | « Démarrer » |
| 48 | Rouler, avec un itinéraire | [clair](maquettes/clair/48-rouler-avec-itineraire.webp), [sombre](maquettes/sombre/48-rouler-avec-itineraire.webp) | Le tracé bleu, puis « Démarrer » |

### Sur la route

![GPS perdu, guidage, hors itinéraire, arrivée, sortie sur la carte et pause, en clair et en sombre](maquettes/apercus/sur-la-route.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 9 | En selle, GPS perdu | [clair](maquettes/clair/9-gps-perdu.webp), [sombre](maquettes/sombre/9-gps-perdu.webp) | Le bandeau ambre, sous les cases |
| 11 | Guidage | [clair](maquettes/clair/11-guidage.webp), [sombre](maquettes/sombre/11-guidage.webp) | Le virage et sa distance, puis la route bleue |
| 11 | Guidage, sans enregistrer | [clair](maquettes/clair/11-guidage-seul.webp), [sombre](maquettes/sombre/11-guidage-seul.webp) | Le virage, puis « Enregistrer la sortie » |
| 12 | Hors itinéraire | [clair](maquettes/clair/12-hors-itineraire.webp), [sombre](maquettes/sombre/12-hors-itineraire.webp) | Le bandeau d'alerte, puis la distance jusqu'au tracé |
| 13 | Arrivée | [clair](maquettes/clair/13-arrivee.webp), [sombre](maquettes/sombre/13-arrivee.webp) | « Arrivée », puis « Terminer » |
| 14 | Guidage, côté chiffres | [clair](maquettes/clair/14-guidage-chiffres.webp), [sombre](maquettes/sombre/14-guidage-chiffres.webp) | La vitesse, puis le virage |
| 15 | La sortie sur la carte | [clair](maquettes/clair/15-sortie-sur-la-carte.webp), [sombre](maquettes/sombre/15-sortie-sur-la-carte.webp) | Ma position, au bout de la route rose |
| 16 | En pause | [clair](maquettes/clair/16-en-pause.webp), [sombre](maquettes/sombre/16-en-pause.webp) | « EN PAUSE », puis « Reprendre » |
| 16 | À l'arrêt | [clair](maquettes/clair/16-a-l-arret.webp), [sombre](maquettes/sombre/16-a-l-arret.webp) | « À L'ARRÊT » |

### Notification

Android dessine la notification : VeloGo en choisit les textes, l'icône et le bouton, pas la forme.

![Trois écrans verrouillés : pendant la sortie, en pause, à l'arrêt](maquettes/apercus/notification.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 50 | Notification, écran verrouillé | [clair](maquettes/clair/50-notification.webp), [sombre](maquettes/sombre/50-notification.webp) | La distance et la durée, puis le bouton |

### Avant de partir

![Signal GPS, fond de carte, accord pour Mapbox et météo](maquettes/apercus/avant-de-partir.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 18 | Signal GPS | [clair](maquettes/clair/18-signal-gps.webp), [sombre](maquettes/sombre/18-signal-gps.webp) | La durée de la recherche, puis « Relancer le GPS » |
| 19 | Fond de carte | [clair](maquettes/clair/19-fond-de-carte.webp), [sombre](maquettes/sombre/19-fond-de-carte.webp) | Les vignettes, celle qui sert étant cernée |
| 52 | Accord avant la première carte Mapbox | [clair](maquettes/clair/52-accord-mapbox.webp), [sombre](maquettes/sombre/52-accord-mapbox.webp) | Ce que Mapbox reçoit, puis les deux boutons |
| 20 | Météo | [clair](maquettes/clair/20-meteo.webp), [sombre](maquettes/sombre/20-meteo.webp) | La température, puis la pluie des deux heures |
| 21 | Météo du trajet | [clair](maquettes/clair/21-meteo-du-trajet.webp), [sombre](maquettes/sombre/21-meteo-du-trajet.webp) | Le résumé en une phrase, puis le profil |

### Itinéraires

![Créer, régler, enregistrer et partager un itinéraire](maquettes/apercus/itineraires.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 49 | Itinéraires, quatre onglets | [clair](maquettes/clair/49-itineraires.webp), [sombre](maquettes/sombre/49-itineraires.webp) | Le tracé, puis « Démarrer le guidage » |
| 49 | Un itinéraire enregistré, rouvert | [clair](maquettes/clair/49-itineraire-rouvert.webp), [sombre](maquettes/sombre/49-itineraire-rouvert.webp) | Son nom, puis « Démarrer le guidage » |
| 22 | Carte vierge | [clair](maquettes/clair/22-carte-vierge.webp), [sombre](maquettes/sombre/22-carte-vierge.webp) | « Touche la carte pour placer le départ. » |
| 22 | Un point de plus, calcul en cours | [clair](maquettes/clair/22-calcul-en-cours.webp), [sombre](maquettes/sombre/22-calcul-en-cours.webp) | Le tronçon en pointillé, puis « Calcul de l'itinéraire… » |
| 23 | Chercher un lieu | [clair](maquettes/clair/23-chercher-un-lieu.webp), [sombre](maquettes/sombre/23-chercher-un-lieu.webp) | Le champ, puis le premier lieu |
| 24 | Un point touché | [clair](maquettes/clair/24-point-touche.webp), [sombre](maquettes/sombre/24-point-touche.webp) | Le point grossi, puis son adresse |
| 25 | Détails du tracé | [clair](maquettes/clair/25-details-du-trace.webp), [sombre](maquettes/sombre/25-details-du-trace.webp) | La distance, puis le profil |
| 26 | Mes itinéraires | [clair](maquettes/clair/26-mes-itineraires.webp), [sombre](maquettes/sombre/26-mes-itineraires.webp) | Le nom, à côté de sa forme |
| 27 | Partager un itinéraire | [clair](maquettes/clair/27-partager.webp), [sombre](maquettes/sombre/27-partager.webp) | L'affiche, puis « Partager l'affiche » |
| 28 | L'affiche | [clair](maquettes/clair/28-affiche.webp), toujours claire | Le tracé, puis la distance |

### Mes sorties

![Accueil, détail, Moi, liste, statistiques et segments](maquettes/apercus/mes-sorties.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 30 | Accueil | [clair](maquettes/clair/30-accueil.webp), [sombre](maquettes/sombre/30-accueil.webp) | Les kilomètres de la semaine, puis la dernière sortie |
| 31 | Détail d'une sortie | [clair](maquettes/clair/31-detail-sortie.webp), [sombre](maquettes/sombre/31-detail-sortie.webp) | La trace, puis la distance |
| 32 | Moi | [clair](maquettes/clair/32-moi.webp), [sombre](maquettes/sombre/32-moi.webp) | Le profil de la plus longue sortie, puis les kilomètres de l'année |
| 33 | Mes sorties par mois | [clair](maquettes/clair/33-mes-sorties.webp), [sombre](maquettes/sombre/33-mes-sorties.webp) | Le mois, puis la distance de chaque sortie |
| 34 | Statistiques et records | [clair](maquettes/clair/34-statistiques.webp), [sombre](maquettes/sombre/34-statistiques.webp) | Les kilomètres de la période, puis les barres |
| 35 | Mes segments | [clair](maquettes/clair/35-mes-segments.webp), [sombre](maquettes/sombre/35-mes-segments.webp) | Le nom, puis le meilleur temps |
| 36 | Un segment | [clair](maquettes/clair/36-segment.webp), [sombre](maquettes/sombre/36-segment.webp) | Le record, puis le dernier passage |
| 37 | Créer un segment | [clair](maquettes/clair/37-creer-un-segment.webp), [sombre](maquettes/sombre/37-creer-un-segment.webp) | Le profil et ses deux poignées |

### Réglages et cartes hors ligne

![Cartes hors ligne, réglages, confidentialité, sources et licences](maquettes/apercus/reglages.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 29 | Cartes hors ligne | [clair](maquettes/clair/29-cartes-hors-ligne.webp), [sombre](maquettes/sombre/29-cartes-hors-ligne.webp) | La place occupée, puis les régions du téléphone |
| 38 | Réglages, version GitHub | [clair](maquettes/clair/38-reglages.webp), [sombre](maquettes/sombre/38-reglages.webp) | La mise à jour, puis les titres des parties |
| 38 | Réglages, version Google Play, sur un Samsung | [clair](maquettes/clair/38-reglages-google-play.webp), [sombre](maquettes/sombre/38-reglages-google-play.webp) | Les titres des parties |
| 39 | Confidentialité, texte provisoire | [clair](maquettes/clair/39-confidentialite.webp), [sombre](maquettes/sombre/39-confidentialite.webp) | La première phrase, puis les titres |
| 39 | Sources et licences | [clair](maquettes/clair/39-sources-et-licences.webp), [sombre](maquettes/sombre/39-sources-et-licences.webp) | Le rappel « Sur la route » |

La liste des licences s'allongera avec les bibliothèques de l'appli.

### Planches

![Écrans vides, messages et erreurs, menus et confirmations](maquettes/apercus/planches.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 40 | Écrans vides | [clair](maquettes/clair/40-ecrans-vides.webp), [sombre](maquettes/sombre/40-ecrans-vides.webp) | Le bouton qui permet de commencer |
| 41 | Messages et erreurs | [clair](maquettes/clair/41-messages-et-erreurs.webp), [sombre](maquettes/sombre/41-messages-et-erreurs.webp) | Ce qui se passe, puis ce qu'on peut faire |
| 42 | Menus et confirmations | [clair](maquettes/clair/42-menus-et-confirmations.webp), [sombre](maquettes/sombre/42-menus-et-confirmations.webp) | Le premier choix ; ce qui efface est en rouge |

### Tablette

![Accueil, itinéraires, en selle et guidage sur une tablette, en paysage](maquettes/apercus/tablette.webp)

| N° | Écran | Images | L'œil va d'abord |
| --- | --- | --- | --- |
| 43 | Accueil | [clair](maquettes/tablette/43-accueil-clair.webp), [sombre](maquettes/tablette/43-accueil-sombre.webp) | La trace de la sortie choisie |
| 44 | Itinéraires | [clair](maquettes/tablette/44-itineraires-clair.webp), [sombre](maquettes/tablette/44-itineraires-sombre.webp) | Le tracé, puis « Démarrer le guidage » |
| 45 | En selle | [clair](maquettes/tablette/45-en-selle-clair.webp), [sombre](maquettes/tablette/45-en-selle-sombre.webp) | La vitesse |
| 46 | Guidage | [clair](maquettes/tablette/46-guidage-clair.webp), [sombre](maquettes/tablette/46-guidage-sombre.webp) | Le virage et sa distance |

### Composants

Tout ce qui sert à construire un écran, sur une page (47) : [clair](maquettes/clair/47-composants.webp), [sombre](maquettes/sombre/47-composants.webp), [plein soleil](maquettes/plein-soleil/47-composants.webp).

![Couleurs, lettres, boutons, champs, lignes, bandeaux et pastilles](maquettes/clair/47-composants.webp)

### Les images

Les écrans font 390 dp de large, au double de leur taille ; ceux de la tablette, 1280 × 800 dp. Les noms, les sorties, les
chiffres et la taille des cartes y sont inventés. Les rues, le relief et les tracés sont vrais.

Pour les refaire, depuis `docs/maquettes/sources/`. La première fois : `npm ci`, puis
`npx playwright-core install chromium-headless-shell`, le navigateur qui les photographie.

```bash
node fabrique.mjs 11 12   # les écrans 11 et 12 ; sans numéro, tous
node apercus.mjs          # les aperçus de cette page
node controle.mjs         # contrastes, zones de touche, textes coupés ou agrandis, textes du cahier des charges
node cartes.mjs           # les cartes ; il faut Internet
```

Chaque écran est un fichier de `ecrans/` ; les couleurs, les lettres et les formes sont dans `outils/style.css`.

## Couleurs du fond de carte

À reprendre dans les styles du cahier des charges (4.3) :

| Élément | Clair | Sombre | Plein soleil |
| --- | --- | --- | --- |
| Terre, mer, côte | `#EDF1EE` `#BCE0E8` `#7FBAC6` | `#12241E` `#07222B` `#1F4A52` | `#FFFFFF` `#D4D4D4` `#000000` |
| Routes, leur bord, autoroutes | `#FFFFFF` `#C8D3CC` `#D2DCD4` | de `#294038` à `#51675D`, `#0A1712`, `#4C6158` | `#FFFFFF`, `#000000`, `#FFFFFF` |
| Pistes cyclables | `#038F6B` | `#02A578` | `#000000` |
| Bâtiments | `#D9E1DC` | `#1D322A` | aucun |
| Noms, leur contour | `#06231B` `#F6F9F7` | `#EEF8F3` `#0C1A15` | `#000000` `#FFFFFF` |

## Interdits

- L'orange, les icônes et les noms de Strava.
- Les mots « Maillot Jaune » dans l'appli, sa fiche ou ses images : c'est une marque du Tour de France. Le dessin d'un
  maillot jaune uni suffit, avec le mot « Distance ». Ni maillot à pois, ni maillot vert uni.
- Du jaune ailleurs que sur le maillot.
- Verre, dégradés, reflets, pilules, bouton rond flottant. Le logo a les siens : ils restent dans le logo.
- Le logo sur un fond sombre sans sa plaque claire.

## Crédits des images

- Images 1 à 10 : © les contributeurs d'OpenStreetMap (ODbL) et IGN ; relief : mission SRTM.
- Images 11 à 52 : fond OpenFreeMap, © OpenMapTiles et les contributeurs d'OpenStreetMap ; relief Mapterhorn, d'après l'IGN ;
  tracés calculés par brouter.de. Vignettes de l'écran 19 : CyclOSM et OpenStreetMap France ; plan et photo aérienne de l'IGN.
- Police Archivo : licence OFL. Icônes Material Symbols : licence Apache 2.0.
