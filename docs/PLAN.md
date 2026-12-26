# Plan de VeloGo : Android, puis iPhone

Écrit le 24/12/2026. Le détail de ce que fait l'appli est dans [CAHIER_DES_CHARGES.md](CAHIER_DES_CHARGES.md) ; en cas de
désaccord entre les deux, le cahier des charges l'emporte.

**Où on en est : jalon 2, le socle, terminé le 26/12/2026, à valider. « VeloGo essai » s'ouvre sur le Mi 9 Lite avec ses quatre
onglets et son style ; GitHub teste et signe à chaque envoi, sans rien publier. Prochain : le jalon 3, Rouler, une fois son plan
accepté.**

## Décisions prises

| Sujet | Choix |
| --- | --- |
| Nom | VeloGo, dans tous les cas. Le risque de marque se mesure avant Google Play, au jalon 9 |
| Identifiant | `fr.velogo.mobile` ; essai : `fr.velogo.mobile.essai`. L'ancienne appli garde `fr.velogo.app` et reste installée, sur le Galaxy A05s |
| Téléphone de référence | Xiaomi Mi 9 Lite, sous Android 10, à la place du Galaxy A05s. L'installation par câble y marche : toucher « Installer » dans les dix secondes. L'émulateur, lui, est sous Android 15 |
| Clé de signature | Créée le 26/12/2026 par un assistant dans le terminal, rangée dans les secrets GitHub, avec une copie hors de GitHub. Son empreinte est dans `CLAUDE.md` |
| Clé de « VeloGo essai » | Celle de cet ordinateur, `~/.android/debug.keystore`, copiée elle aussi. Sans elle, il faudrait désinstaller l'essai pour le mettre à jour, et perdre ses sorties |
| Onglets | Accueil, Itinéraires, Rouler, Communauté, Moi ; quatre jusqu'au jalon 11, sans Communauté. Les réglages derrière la roue dentée de « Moi » |
| Style | Retenu sur images, figé le 25/12/2026 : rangé comme Strava, aux couleurs du logo. Voir [STYLE.md](STYLE.md) |
| Thèmes | Clair et sombre, et pas d'autre. Le mode « plein soleil » est abandonné depuis le 25/12/2026, pour toutes les versions |
| Communauté | Compte facultatif ; fil, sorties de groupe, classement à maillots. Au jalon 11, après la version 1.0 |
| Pause automatique | Inchangée : reprise au-dessus de 6 km/h |
| Skills | Vingt, copiés dans ce dépôt à une version figée : voir [SKILLS.md](SKILLS.md) |

## Architecture

Tout ce qui calcule vit dans un socle commun, sans rien d'Android dedans. Sur iPhone, il restera les écrans, le GPS et le
branchement des cartes et des itinéraires.

```mermaid
flowchart TB
  subgraph android["Android, maintenant"]
    a1["Écrans et notification"]
    a2["GPS, voix, téléchargements"]
    a3["Cartes : MapLibre et Mapbox"]
    a4["Itinéraires : BRouter"]
  end
  subgraph iphone["iPhone, après la version 1.0"]
    i1["Écrans : repris d'Android ou refaits"]
    i2["GPS, voix, écran verrouillé"]
    i3["Cartes : MapLibre et Mapbox"]
    i4["Itinéraires : Beerouter, à valider"]
  end
  subgraph socle["Commun aux deux, testé sans téléphone"]
    s1["Calculs : distances, pause, altitude, segments, records, GPX, lecture des cartes hors ligne"]
    s2["Données : sorties, trajets, segments, records et réglages"]
  end
  android --> socle
  iphone -.-> socle
```

| Module | Contenu | Raison |
| --- | --- | --- |
| `noyau` | Tous les calculs | Se teste sur l'ordinateur et se reprend tel quel sur iPhone |
| `donnees` | Sorties, trajets, segments, réglages | Une seule base de données pour les deux systèmes |
| `itineraire` | Une seule entrée : « calcule ce trajet » | Changer de moteur sur iPhone ne touche rien d'autre |
| `carte` | Une seule entrée pour MapLibre et Mapbox | Un seul moteur de carte tourne à la fois |
| `app` | Écrans, GPS, notification, versions `github` et `play` | Ce qui dépend d'Android reste à cet endroit |

Pas de Hilt, l'outil d'assemblage habituel d'Android : il n'existe pas sur iPhone. Les pièces s'assemblent à la main.

## Versions relevées le 24/12/2026

| Brique | Version | Raison |
| --- | --- | --- |
| Kotlin | 2.4.21 | La 2.5.0 date du 30/11/2026, mais KSP 2.3.16, qui génère le code de la base, est encore construit sur la 2.4.21 |
| Android Gradle Plugin, Gradle | 9.5.3, 9.9.4 | Derniers correctifs |
| Jetpack Compose, Material 3 | BOM 2026.12.00, 1.5.0 | Écrans réutilisables sur iPhone avec Compose Multiplatform 1.13.0 |
| Navigation 3 | 1.2.2 | Outil actuel de Google pour Compose, adapté aux grands écrans |
| Room | 3.0.3 | Même base de données sur Android et iPhone |
| MapLibre Native | 13.8.1, OpenGL ES | La 13.8.0 corrige encore six défauts propres à la variante Vulkan |
| Mapbox Maps SDK | 11.37.1, variante ndk27 | Sortie le 15/12/2026, donc loin de la limite de douze mois |
| OkHttp | 4.12.0 | Celle qu'embarque MapLibre 13.8.1 |
| BRouter | 1.7.10 | La 1.7.11 attend des données au numéro 11.3 ; celles de brouter.de portent encore le 11.2, celui de la 1.7.10. À revoir au jalon 5 |
| Robolectric, Roborazzi | 4.18.1, 1.83.0 | Rendent chaque écran en image sans téléphone |
| Planetiler, go-pmtiles, bundletool | 0.11.2, 1.31.2, 1.18.3 | Fabrique des cartes, contrôle de la version Google Play |

Android visé : minSdk 26, targetSdk 37, compileSdk 37.1. Toutes ces versions s'entendent : la fabrication l'a prouvé au jalon 2, sur
l'ordinateur et sur GitHub, iPhone simulé compris. MapLibre, Mapbox et OkHttp n'y sont pas encore : ils arrivent au jalon 4.

## Outils de l'ordinateur

Installés au jalon 0, sur Ubuntu. En tout, environ 6,7 Go sur le disque.

| Outil | Version | Rôle |
| --- | --- | --- |
| JDK | 21, à côté du Java 25 du système, qui reste celui par défaut | Transformer le code en appli |
| SDK Android, dans `~/Android/Sdk` | build-tools 36.0.0, plateforme 37.1 | Fabriquer l'appli, parler au téléphone |
| Émulateur `velogo_a15` | Android 15, 1080 × 2400 | Essayer l'appli sans le téléphone, et sur un Android récent |
| `android`, de Google | 1.1.17205650, statistiques coupées dans `~/.androidrc` | Installer le SDK, lire la documentation |
| `agent-device` | 0.22.12, verrouillé sur l'émulateur par `agent-device.json` | Toucher et lire l'écran |

Au jalon 1, l'outil qui dessine les maquettes s'est ajouté dans `docs/maquettes/sources/`, et nulle part ailleurs : MapLibre
GL JS 6.23.1 et Playwright 1.64.1. Rien de tout cela n'entre dans l'appli.

Au jalon 2, `pmtiles` s'est ajouté dans `~/.local/bin`, pour découper les cartes. Gradle et les bibliothèques sont arrivés seuls.

La protection du téléphone est éprouvée avec les dix-sept tâches Gradle du projet qui touchent un appareil. Elle lit les commandes,
pas l'intérieur des scripts : ceux du projet nomment toujours l'émulateur.

À prendre le moment venu, dans les Releases de leur dépôt : Planetiler (jalon 5), bundletool (jalon 9). Au jalon 10, une image
d'Android 8.0, le plus ancien accepté : 1 Go à télécharger.

## Jalons

Chaque jalon commence en mode plan et finit par des preuves : tests, captures, essai sur le téléphone.

| Jalon | À voir sur le téléphone | Risque |
| --- | --- | --- |
| 0. Mise en route | Rien d'installé ; l'ordinateur reconnaît le téléphone | Aucun : la protection du téléphone est déjà en place |
| 1. Style | Rien ; tous les écrans de la version 1.0 sont en images | Changer d'avis après le jalon 3 oblige à refaire des écrans |
| 2. Socle | « VeloGo essai » s'ouvre avec ses onglets et son style | Perdre la clé ou son mot de passe interdit toute mise à jour future |
| 3. Rouler | Une vraie sortie enregistrée, écran éteint | Xiaomi coupe facilement une appli, écran éteint : l'essayer tôt, et comparer avec l'ancienne VeloGo sur le Galaxy A05s |
| 4. Carte | La position, la boussole et les fonds de carte | Mapbox plafonne à 100 appareils par mois, émulateurs compris |
| 5. Cartes hors ligne | Une région téléchargée, puis la carte en mode avion | Manquer de place : la taille s'affiche avant chaque téléchargement |
| 6. Activités | Accueil, statistiques, segments, et les anciennes sorties importées | Elles sont sur le Galaxy A05s : les exporter (« Sauvegarder mes sorties ») avant de le vider ou de s'en séparer |
| 7. Itinéraires | Un trajet tracé au doigt, enregistré, partagé en affiche | Un calcul trop lent sur un très long trajet : 80 km prennent 1 s sur le Mi 9 Lite |
| 8. Guidage | Une sortie guidée, avec la voix | Une consigne fausse : commencer par un parcours connu, et suivre la signalisation |
| 9. Le reste | Météo, réglages, confidentialité, version Google Play | Attendre des testeurs : Google en demande 12 pendant 14 jours, à chercher dès le jalon 5. Marque VeloGo à vérifier |
| 10. Parité | La version 1.0, après le « publie » | Une case cochée trop vite : chaque ligne de `docs/PARITE.md` cite sa preuve |
| 11. Communauté | Le fil, les sorties de groupe et le classement, avec un compte facultatif | Un serveur à surveiller, des signalements à traiter, une loi en préparation : tout relire avant de commencer |
| 12. iPhone, premiers pas | « VeloGo essai » sur l'iPhone : GPS, carte, sortie | Avec un compte Apple gratuit, l'appli ne s'ouvre plus au bout de 7 jours |
| 13. iPhone, parité | Cartes hors ligne, itinéraires, guidage, communauté | L'App Store coûte 99 $ par an |

Le jalon 2 contient deux essais techniques : calculer un itinéraire à Corte et lire une carte hors ligne. Ce sont les deux
parties les plus risquées, autant les éprouver d'abord. Réussis le 26/12/2026 sur le Mi 9 Lite : 2,3 km dans Corte en 0,4 s, 80,6 km
de Corte à Ajaccio en 1,0 s, et les trois rues cherchées sont sur la carte. Leur page n'existe que dans « VeloGo essai », et disparaît
au jalon 7.

## Reste à vérifier

- Mon essai dehors, en plein jour, reste à faire : la netteté de « VeloGo essai », puis les images des écrans 9, 11 et 12 sur le
  téléphone, en plein écran. Je dirai s'ils doivent changer, avant le jalon 3 pour le 9, avant le jalon 8 pour les 11 et 12.
- Les deux images du logo (cahier des charges, 4.7) manquent encore dans `docs/logo/`. Il n'y en a qu'une petite copie, de 288 points :
  l'icône de l'appli est provisoire, et le logo un peu flou sur l'écran de démarrage (51) et l'affiche (28).
- Jalon 9 : le texte de la page « Confidentialité » (39) est provisoire. Le vrai s'écrit avec `docs/CONFIDENTIALITE.md`.
- Jalon 4 : le Mi 9 Lite a une boussole, et le cahier des charges s'en passe. À décider : l'appli s'en sert-elle à l'arrêt ?
- Les registres de marques (INPI, EUIPO), avant Google Play.
- Les conditions de Mapbox, d'Open-Meteo, de CyclOSM et de l'IGN, au jalon où chaque service entre.
- Jalon 5 : le numéro des données publiées par brouter.de, 11.2 au 25/12/2026. S'il passe à 11.3, BRouter passe à la 1.7.11.
- Avant la communauté : le projet de loi sur les réseaux sociaux, l'offre gratuite de Supabase, les règles de Google Play sur
  les contenus des utilisateurs (cahier des charges, 3.21).
