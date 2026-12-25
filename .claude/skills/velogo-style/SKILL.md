---
name: velogo-style
description: Le style de VeloGo et les 40 signes d'une appli « faite par IA » à éviter, avec des contrôles à lancer sur le code Compose. À lire avant de dessiner ou de modifier un écran, un composant, une icône, une couleur ou un texte, et à dérouler avant de dire qu'un écran est fini.
---

# Style de VeloGo

La consigne : « qu'elle fasse moins application IA, je veux vraiment que ça reste pro ». Ni verre, ni dégradés, ni
reflets, ni pilules partout, ni textes d'aide bavards.

Le style retenu est décrit dans `docs/STYLE.md`, avec les images des écrans : lis-le d'abord. Il l'emporte sur ce qui suit.

## Repères fixes

- **Marque** : vert foncé `#014A38`, vert vif `#01CD95`, rose `#E70180`. Logo toujours posé sur une plaque claire.
- **Fonctions** : vert vif pour agir ; rose pour la trace, le profil, « Terminer » et la pente qui monte ; bleu `#1565C0`
  pour l'itinéraire à suivre et la pluie ; jaune pour le maillot du premier, nulle part ailleurs ; ambre pour ce qui demande
  attention ; rouge pour les erreurs et la pointe nord de la boussole. Une couleur de fonction ne sert jamais de décoration.
- **Signature** : le bas de chaque carte suit le vrai profil de la sortie, souligné par la route rose du logo.
- **Lettres** : Archivo pour les textes et les chiffres, icônes Material Symbols.
- **Soleil** : écran LCD peu lumineux, lu à bout de bras en roulant. Un gros chiffre vaut mieux que trois petits.
- **Gants** : 48 dp au minimum, bien plus grand pendant une sortie.
- **Onglets** : Accueil, Itinéraires, Rouler (case pleine, vert vif), Communauté (à partir du jalon 11), Moi. Les réglages
  sont derrière la roue dentée de « Moi ».
- **Applis aimées** : Strava, Revolut, Spotify, Apple Music, Plan. En reprendre la clarté et les gestes, jamais
  l'identité. L'orange de Strava, ses icônes et ses noms de fonctions sont interdits.

## Les signes à chasser

Chaque ligne : le signe, puis ce qu'on fait à la place.

### Aspect

1. Un emoji en guise d'icône → une icône Material Symbols.
2. Un dégradé, surtout violet ou indigo → une couleur pleine du thème.
3. Tout l'écran en cartes blanches arrondies → des blocs pleine largeur, sans arrondi, séparés par 10 dp de fond.
4. Une icône dans un petit carré teinté devant chaque ligne → l'icône seule, ou rien. Le carré plein est réservé aux dates
   et aux records.
5. Des ombres partout → deux niveaux au plus, et seulement pour ce qui flotte sur la carte.
6. Des gris choisis au hasard → les couleurs du thème.
7. Un bouton-pilule qui flotte → un bouton large, ancré en bas, sous le pouce.
8. Trois statistiques égales en haut de l'écran → un seul chiffre dominant, les autres en retrait.
9. Du flou ou du verre → une plaque pleine. La carte est dans sa propre surface : Compose ne peut pas la flouter.
10. Une pastille « Nouveau » ou un badge à chaque ligne → une pastille dit un état réel, une par ligne au plus.
11. Des coins très arrondis partout, champs compris → un seul rayon, 8 dp, et seulement sur ce qui se touche.

### Structure

12. Une longue liste dans une colonne qui défile → `LazyColumn`, avec une clé stable.
13. Une marge du haut en dur → les marges du système (`WindowInsets`).
14. Un chevron à chaque ligne → seulement quand l'appui ouvre un autre écran.
15. Une fenêtre fabriquée à la main → `ModalBottomSheet` ou `AlertDialog`.
16. Des largeurs fixes → des proportions et les classes de taille d'écran.
17. Une cible de moins de 48 dp → une zone d'appui agrandie autour de l'icône.
18. Le clavier qui cache le champ ou le bouton → `imePadding`.
19. Des réglages en vrac → les sections du cahier des charges (3.16), dans cet ordre.
20. Un écran de données centré comme une affiche → aligné en haut ; centré seulement quand il est vide.
21. Du contenu sous la barre de gestes → une marge basse sur tout ce qui défile.

### Navigation

22. Un bouton rond qui dépasse au milieu de la barre → « Rouler » est une case pleine, à la même hauteur que les autres.
23. Un « < Retour » écrit dans la page → le retour du système et sa prévisualisation.
24. Deux barres de titre l'une sur l'autre → une seule.
25. Des destinations en texte libre → les clés typées de Navigation 3.

### Textes

26. « Bon retour, Paul ! 👋 » → le contenu d'abord, sans accueil.
27. Trois pages de présentation au premier lancement → une explication au moment où l'appli en a besoin.
28. Une fenêtre pour tout confirmer → seulement pour ce qui ne s'annule pas ; sinon, un « Annuler » après coup.
29. Points d'exclamation, superlatifs, chiffres inventés → des phrases courtes, à la deuxième personne, avec les vrais
    chiffres.
30. Un texte d'exemple à la place de l'étiquette d'un champ → une étiquette toujours visible.
31. Une phrase d'aide sous chaque élément → un libellé qui se comprend seul.

### Mouvement

32. Un appui sans réponse visible → l'ondulation Material, ou un changement d'état immédiat.
33. Une animation qui redessine tout l'écran → `graphicsLayer` ou un `Modifier` lu au dessin.
34. Une roue d'attente seule → garder l'ancien contenu affiché pendant la mise à jour.
35. Un écran de données sans ses états → prévoir vide, en cours, erreur et hors ligne.
36. Une vibration à chaque appui → réservée aux consignes de guidage, à la pluie et à « Terminer » maintenu.
37. Une entrée animée pour chaque élément → rien. Aucune animation continue pendant une sortie.

### Comportement

38. Un réglage qui ne change rien → chaque réglage est lu quelque part, avec un test.
39. Une suppression à moitié faite → effacer aussi les fichiers, notifications, records et passages liés.
40. Un bouton gris sans explication → dire ce qui manque, ou ne pas montrer le bouton.

## Contrôles à lancer

Depuis la racine du dépôt, avec `rg` (ripgrep). Garde le point final : sans lui, `rg` attend un texte et ne rend pas la
main. Une ligne trouvée est une piste à examiner, pas forcément une faute.

```bash
# 1. Emoji dans le code ou les textes
rg -n '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]' -g '*.kt' -g 'strings*.xml' .
# 2 et 9. Dégradés et flou
rg -n 'Brush\.(linear|radial|vertical|horizontal|sweep)Gradient|\.blur\(|RenderEffect' -g '*.kt' .
# 6. Couleurs écrites hors du thème
rg -n 'Color\(0x[0-9A-Fa-f]{8}\)' -g '*.kt' -g '!**/theme/**' .
# 7 et 11. Pilules et rayons au hasard
rg -n 'CircleShape|RoundedCornerShape\((2[0-9]|[3-9][0-9]|percent|50)' -g '*.kt' -g '!**/theme/**' .
# 12. Colonne qui défile autour d'une liste
rg -n 'verticalScroll\(' -g '*.kt' .
# 13. Marge du haut en dur
rg -n 'padding\(top = (2[4-9]|[3-9][0-9])\.dp' -g '*.kt' .
# 34. Roues d'attente
rg -n 'CircularProgressIndicator' -g '*.kt' .
# 37. Animations sans fin
rg -n 'rememberInfiniteTransition|infiniteRepeatable' -g '*.kt' .
```

## Avant de dire « fini »

1. Regarde les captures : clair, sombre, tablette, et textes agrandis à 200 %, ou à 130 % sur les écrans où l'on roule.
2. Pour chaque écran, écris en deux phrases où l'œil va d'abord. Si ce n'est ni le chiffre ni l'action qui compte,
   recommence.
3. Ouvre l'écran comme si tu arrivais par hasard : quelle appli, quel écran, comment revenir ? Une réponse qui manque est
   un défaut à corriger.
4. Dis quels signes tu as trouvés et corrigés, et ce que tu n'as pas pu vérifier.

---

Adapté pour VeloGo et Jetpack Compose de [draftbit/mobile-taste-skill](https://github.com/draftbit/mobile-taste-skill)
(`skills/_shared/references/tells.md`, version eb58d98, licence MIT, voir `LICENSE`).
