# Skills de VeloGo

Un skill est un mode d'emploi que Claude Code lit quand il en a besoin. Les vingt de ce dépôt sont copiés dans
`.claude/skills/`, à une version figée : une mise à jour de leur auteur ne change jamais les consignes à l'insu de personne.
Chaque dossier contient la licence d'origine.

## Installés

| Skill | Quand s'en servir | Source | Modifié |
| --- | --- | --- | --- |
| `velogo-style` | Avant de dessiner ou de modifier un écran, puis avant de dire qu'il est fini | Adapté de draftbit/mobile-taste-skill | Réécrit pour VeloGo et Compose |
| `android-design-guidelines` | Choisir un composant, contrôler l'accessibilité | ehmo/platform-design-skills | Exceptions VeloGo en tête |
| `grilling` | Au début d'un jalon, pour poser les questions qui manquent | mattpocock/skills | Non |
| `tdd` | Tout calcul du module `noyau` : le test d'abord | mattpocock/skills | Non |
| `codebase-design` | Dessiner ou découper un module | mattpocock/skills | Non |
| `diagnosing-bugs` | Une panne : la reproduire avant de la corriger | mattpocock/skills | Non |
| `relecture` | À la fin de chaque jalon | mattpocock/skills (`code-review`) | Renommé, branché sur le cahier des charges |
| `wizard` | Créer la clé de signature, ranger un secret : un assistant que la personne lance elle-même | mattpocock/skills | Non |
| `handoff` | Changer de conversation : écrire la note de passage (`/handoff`) | mattpocock/skills | Non |
| `agent-device` | Ouvrir l'appli, toucher l'écran, le lire, le photographier | callstack/agent-device | Règles VeloGo en tête |
| `dogfood` | Explorer une version d'essai à la recherche de défauts | callstack/agent-device | Non |
| `android-cli` | Émulateur, SDK, documentation officielle d'Android | android/skills (Google) | Non |
| `navigation-3` | Navigation entre les écrans | android/skills (Google) | Non |
| `edge-to-edge` | Contenu caché par les barres du système ou le clavier | android/skills (Google) | Non |
| `adaptive` | Tablettes, pliables, rotation | android/skills (Google) | Non |
| `jetpack-compose-performance` | Un écran qui saccade | android/skills (Google) | Non |
| `maplibre-native-gl-js-parity` | Un style qui marche dans l'aperçu web et pas sur Android | maplibre/maplibre-agent-skills | Non |
| `maplibre-cartography` | Dessiner les styles de carte | maplibre/maplibre-agent-skills | Non |
| `maplibre-fonts-glyphs` | Polices des cartes, en ligne et hors ligne | maplibre/maplibre-agent-skills | Non |
| `kotlin-tooling-agp9-migration` | Organiser les modules communs à Android et à l'iPhone | Kotlin/kotlin-agent-skills (JetBrains) | Non |

En cas de désaccord, l'ordre est : le cahier des charges, puis `CLAUDE.md`, puis `velogo-style`, puis les autres skills.

## Versions et licences

| Dépôt | Version copiée | Licence |
| --- | --- | --- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | 688f28b1fffc493a91d0d92f4a41ec1a8a853194, 23/12/2026 | MIT |
| [callstack/agent-device](https://github.com/callstack/agent-device) | 6f303826b4cf902e9900fc5e466dea3fb8b0f0e4, 24/12/2026 | MIT |
| [ehmo/platform-design-skills](https://github.com/ehmo/platform-design-skills) | 571fd52e2d9705253a73b8f919a424ff95ad5bbe, 29/11/2026 | MIT |
| [draftbit/mobile-taste-skill](https://github.com/draftbit/mobile-taste-skill) | eb58d9896d446b574ba4b0fb83e3587e8708a9e1, 02/07/2026 | MIT |
| [android/skills](https://github.com/android/skills) | 8e780adf75c24cefcd8d0f239c4b9cd0a4227724, 17/12/2026 | Apache 2.0 |
| [maplibre/maplibre-agent-skills](https://github.com/maplibre/maplibre-agent-skills) | fcad4412cdee9b535c2a004bc3bfbacb91eaea23, 22/12/2026 | MIT |
| [Kotlin/kotlin-agent-skills](https://github.com/Kotlin/kotlin-agent-skills) | 698af2dc51df8052a29284f14e6494805c23989d, 08/12/2026 | Apache 2.0 |

Les dossiers `agents/`, qui ne servent qu'à Codex, n'ont pas été copiés. Quelques skills de MapLibre renvoient vers des
skills voisins qui ne sont pas ici : c'est normal.

## À ajouter plus tard

Au jalon 1, aucun : `velogo-style` et `maplibre-cartography`, déjà là, ont suffi pour dessiner les écrans.

| Quand | Skill | Source | Rôle |
| --- | --- | --- | --- |
| Jalon 5 | `maplibre-terrain-rendering`, `maplibre-pmtiles-patterns` | maplibre/maplibre-agent-skills | Relief ombré, fabrique des cartes |
| Jalon 9 | `play-policy-insights`, `r8-analyzer` | android/skills (Google) | Règles de Google Play, taille de l'appli |
| Jalon 9 | `app-store-screenshots` | ParthJadhav/app-store-screenshots | Images de la fiche Google Play, puis de l'App Store |
| iPhone | `ios`, `ios-simulator` | ehmo/platform-design-skills, callstack/agent-device | Style d'Apple, essais sur le simulateur |
| iPhone | `app-store-review` | safaiyeh/app-store-review-skill | Règles de l'App Store |

## Écartés

| Dépôt | Raison |
| --- | --- |
| nextlevelbuilder/ui-ux-pro-max-skill | Essayé sur VeloGo le 24/12/2026 : un orange proche de celui de Strava, puis des dégradés avec une police pour enfants |
| expo/skills | Réservé aux applis Expo et React Native |
| callstackincubator/agent-skills | Pensé pour React Native |
| adamlyttleapps/claude-skill-app-onboarding-questionnaire | Conçu pour vendre un abonnement |
| ceorkm/mobile-app-ui-design | Conseille halos et effets de verre, vise le web, et n'a pas de fichier de licence |
