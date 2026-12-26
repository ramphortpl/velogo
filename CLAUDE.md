# VeloGo

Appli Android de vélo pour la France, gratuite, en Kotlin et Jetpack Compose. L'iPhone viendra après la version 1.0.
Je ne suis pas développeur : réponds en français simple, sans jargon, et dis-moi ce que je dois vérifier moi-même.

**Où on en est : jalon 2, le socle, terminé le 26/12/2026, à valider. « VeloGo essai » s'ouvre sur mon téléphone avec ses quatre
onglets ; GitHub teste et signe à chaque envoi, sans rien publier. Prochain : le plan du jalon 3, Rouler, puis mon accord.** Mets cette
ligne à jour à la fin de chaque jalon.

## À lire

- `docs/CAHIER_DES_CHARGES.md` : tout ce que l'appli doit faire, et les pièges connus. Relis la partie utile avant chaque
  étape ; il est long, ne le charge pas en entier à chaque fois.
- `docs/PLAN.md` : architecture, versions, jalons, décisions prises.
- `docs/STYLE.md` : le style retenu, avec les images de tous les écrans, numérotées. À relire avant tout écran.
- `docs/SKILLS.md` : les skills du projet et quand s'en servir.
- `docs/PARITE.md` : une case par fonction, cochée seulement avec sa preuve. Avant un jalon, cherche ses cases :
  `grep "jalon 3 ·" docs/PARITE.md`.

## Règles

- Mode plan au début de chaque jalon : pas une ligne de code avant que j'aie validé.
- Ne publie aucune version (Release GitHub) tant que je n'ai pas écrit « publie ».
- Aucun secret dans la conversation, le code, le journal ou les tests. Pour la clé et les jetons, prépare un assistant que
  je lance moi-même (skill `wizard`).
- Mon téléphone, un Xiaomi Mi 9 Lite : n'y installe et n'y manipule que `fr.velogo.mobile.essai`. `fr.velogo.app` est mon
  ancienne appli, avec mes vraies sorties, sur le Galaxy A05s : n'y touche jamais. Le hook
  `.claude/hooks/protege_telephone.py` refuse les commandes dangereuses ; ne le contourne pas, et demande-moi avant de le
  modifier.
- Sur mon téléphone, c'est moi qui touche l'écran. `agent-device` ne sert que sur l'émulateur : lance-le depuis la racine du
  projet, où `agent-device.json` l'y verrouille.
- Ne lance jamais `android init` ni `android skills add` : ils installent des skills personnels, qui passeraient avant ceux du
  projet.
- Rien de payant, et aucun compte ni aucune clé sans me prévenir.
- N'invente rien : si une bibliothèque ou un service ne permet pas ce que je demande, dis-le et propose autre chose.
- Fini veut dire prouvé : tests et lint au vert, captures, et la preuve notée dans `docs/PARITE.md`.

## Déjà décidé

- Style : rangé comme Strava, aux couleurs de mon logo. Le jaune est réservé au maillot du premier.
- Cinq onglets : Accueil, Itinéraires, Rouler, Communauté, Moi. « Communauté » n'apparaît qu'au jalon 11.
- Communauté : compte facultatif, tout le reste marche sans. Aucun compte ni serveur n'est créé avant que je le dise.

À ne pas reproposer :

- Changer le nom VeloGo, ou faire reprendre la pause automatique dès 3,6 km/h.
- Google Maps, l'API de Strava, les cartes IGN TOP 25, le Navigation SDK de Mapbox (cahier des charges, partie 5).
- Le mode « plein soleil », abandonné le 25/12/2026 pour toutes les versions : l'appli a deux thèmes, clair et sombre.

## Architecture

`noyau` (calculs) et `donnees` (base, réglages) sans rien d'Android, communs avec l'iPhone. `itineraire` et `carte` : une
seule entrée chacun. `app` : écrans, GPS, notification, versions `github` et `play`. Détail dans `docs/PLAN.md`.
À côté : `fabrique/` prépare les données des cartes et des itinéraires ; `outils/`, les icônes et la signature.

## Signature

La clé de VeloGo est dans les secrets GitHub, avec une copie ailleurs. Perdue, plus aucune mise à jour n'est possible : ne la
remplace jamais. L'empreinte SHA-256 de son certificat, publique, est la seule de ce fichier, car `outils/signe.sh` l'y cherche :

`BF:92:FD:14:EB:AD:D5:D9:9A:BD:5B:10:1F:E4:E4:20:6E:78:3E:8F:8D:D6:88:C7:3C:30:22:75:6D:9B:A2:72`

## Commandes

```bash
# Tests et captures comparées, puis contrôle du code des deux versions et de l'essai
./gradlew jvmTest :itineraire:test :app:verifyRoborazziGithubEssai
./gradlew lintGithubRelease lintPlayRelease lintGithubEssai
# Un écran change exprès : refaire les captures (docs/captures), puis les regarder
./gradlew recordRoborazziGithubEssai
# « VeloGo essai », dans app/build/outputs/apk/github/essai
./gradlew assembleGithubEssai
# L'empreinte d'un APK : la même que dans « Signature », en minuscules et sans les deux-points
~/Android/Sdk/build-tools/36.0.0/apksigner verify --print-certs fichier.apk
# Essais de la protection du téléphone et des outils
python3 .claude/hooks/test_protege_telephone.py && python3 fabrique/test_decoupe_rd5.py && python3 outils/test_pages16ko.py
# Téléphone simulé, Android 15, sans fenêtre (en arrière-plan) ; puis son arrêt
~/Android/Sdk/emulator/emulator -avd velogo_a15 -no-window -no-audio -no-snapshot -no-metrics -gpu swangle_indirect
adb -s emulator-5554 emu kill
# Images des écrans, depuis docs/maquettes/sources (la première fois : npm ci). Sans numéro : toutes
node fabrique.mjs 11 12 && node apercus.mjs && node controle.mjs
```

À chaque envoi, GitHub refait les tests, les captures et les contrôles, essaie la partie commune sur un iPhone simulé, puis signe :
`.github/workflows/fabrication.yml`.
