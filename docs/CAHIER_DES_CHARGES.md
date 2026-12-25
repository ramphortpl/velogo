# Cahier des charges de VeloGo

Ce document reprend le prompt écrit le 24/12/2026 pour refaire VeloGo de zéro, avec les décisions prises le même jour.
Elles sont reportées dans le texte, aux endroits concernés ; le tableau les résume.

| Sujet | Décision du 24/12/2026 | Où |
| --- | --- | --- |
| Nom | VeloGo est gardé dans tous les cas | 1 |
| Identifiant | `fr.velogo.mobile` ; l'ancienne appli garde `fr.velogo.app` et reste installée à côté | 1 |
| Clé de signature | Créée par un assistant dans mon terminal, rangée dans les secrets GitHub, jamais dans ce dépôt public | 1 |
| Protection du téléphone | Le hook est en place, étendu à Gradle, fastboot et agent-device | 1 |
| Téléphone de référence | Xiaomi Mi 9 Lite, à la place du Samsung Galaxy A05s | 2 |
| Onglets | Cinq : Accueil, Itinéraires, Rouler, Communauté, Moi. Les réglages sont derrière la roue dentée de « Moi » | 3.1 |
| Style | Retenu sur images : rangé comme Strava, aux couleurs de mon logo ; le jaune réservé au maillot du premier | 3.19, `docs/STYLE.md` |
| Communauté | Oui, avec un compte facultatif : fil, sorties de groupe, classement à maillots. Après la version 1.0 | 3.21 |
| Pause automatique | Inchangée : elle reprend au-dessus de 6 km/h. Une reprise dès 3,6 km/h a été proposée, je l'ai refusée | 3.2 |
| Skills | Ceux de ma liste qui servent, plus les officiels de Google, MapLibre et JetBrains | 6 |
| iPhone | Après la version 1.0 Android, préparé dès maintenant | 8 |

Faits nouveaux, vérifiés le 24/12/2026 et ajoutés au texte : numérotation des fabrications (1), BRouter 1.7.11 (4.1),
rendez-vous arrêtés après 60 jours (4.2), vérification des développeurs par Google (4.6).

---

Bonjour. Je veux créer VeloGo, mon appli Android de vélo, en partant de zéro dans ce dépôt vide : nouveau code,
nouvelle interface, plus belle, plus simple et plus pro que Strava. Une première version existe (0.10.47), mais tu
n'as pas son code et tu n'en as pas besoin : ce message décrit tout ce qu'elle fait (partie 3), ce qu'il faut
recréer autour d'elle (partie 4) et les pièges qu'elle a rencontrés (partie 5). Rien n'est à reprendre de
l'ancienne : ni données, ni clé, ni fichiers. La nouvelle appli doit d'abord savoir faire tout cela ; les nouveautés
viendront ensuite. Lis tout ce document avant de commencer : c'est le cahier des charges, relis-en la partie utile
avant chaque étape.

# 0. Comment travailler avec moi

- Je ne suis pas développeur : explique en français simple, sans jargon, et dis-moi ce que je dois vérifier moi-même.
- N'invente rien. Si une bibliothèque, une API ou une source de données ne permet pas ce que je demande, dis-le et
  propose autre chose. Dis aussi ce que tu n'as pas pu vérifier. Les faits de ce message ont été relevés fin 2026 :
  vérifie les versions, les adresses et les conditions des services avant de t'y fier.
- 100 % gratuit : aucune API payante. Préviens-moi avant tout compte ou toute clé.
- Ma musique (Spotify, Deezer, YouTube Music…) n'est jamais coupée ni baissée, sauf par le guidage vocal : désactivable,
  il la baisse le temps d'une phrase, sans l'arrêter. Aucune autre prise du focus audio.
- Ne me demande jamais un mot de passe ou un jeton dans la conversation. Les secrets vont dans les secrets du dépôt
  GitHub, jamais dans le code, le journal, les tests ni la conversation.
- Ne désinstalle aucune appli de mon téléphone et n'efface aucune donnée sans me le demander.
- Ne publie aucune version (Release GitHub) tant que je n'ai pas écrit « publie ».
- Le plan d'ensemble est dans docs/PLAN.md. Repasse en mode plan au début de chaque jalon : pas une ligne de code avant
  que j'aie validé.

# 1. Le projet

- Nom : VeloGo, gardé dans tous les cas (ma décision du 24/12/2026, en sachant qu'une marque hongroise de pièces de vélo
  et des magasins de Kyiv portent déjà ce nom). Le 26/11/2026, aucune appli de Google Play ne le portait (recherche du
  magasin français). Les marques déposées n'ont pas été vérifiées : avant d'ouvrir l'appli à tous, regarde les bases
  gratuites de l'INPI (data.inpi.fr) et de l'EUIPO et dis-moi le risque, car Google retire une appli dont le nom est
  contesté.
- Identifiant : fr.velogo.mobile. L'ancienne appli garde fr.velogo.app, lié à son ancienne clé : Google peut refuser
  d'enregistrer un identifiant déjà signé par une autre clé, et les deux applis s'installent ainsi côte à côte, sans
  désinstaller l'ancienne. Avant la première publication, vérifie que fr.velogo.mobile est libre sur Google Play : après,
  il ne change plus jamais.
- Ce dépôt GitHub est public : les fabrications (GitHub Actions) y sont gratuites, l'appli télécharge ses cartes et
  ses mises à jour dans ses Releases sans identifiant, et la politique de confidentialité y a une adresse stable.
- Une nouvelle clé de signature, à créer au jalon 2 : PKCS12, RSA 4096, mot de passe aléatoire d'au moins 40
  caractères. Prépare pour cela un assistant que je lance moi-même dans mon terminal (skill wizard) : il crée la clé,
  affiche le mot de passe une seule fois dans ce terminal, pour que je le range dans mon gestionnaire de mots de passe,
  puis envoie la clé et le mot de passe dans les secrets VELOGO_KEYSTORE et VELOGO_KEYSTORE_PASSWORD. Ni la clé ni le mot
  de passe n'apparaissent dans la conversation, le journal ou le dépôt. J'en garde une copie hors de GitHub, car un
  secret GitHub ne se relit pas. Seule la fabrication GitHub signe. Même clé pour toujours et pour les deux
  distributions : Android n'installe une mise à jour que si elle porte la même signature. Note
  l'empreinte SHA-256 du certificat dans le CLAUDE.md, pour que je puisse vérifier un APK.
- Numéros : versionCode = numéro de la fabrication GitHub (toujours croissant : chaque APK s'installe par-dessus le
  précédent) ; étiquette vMAJEUR.MINEUR.<versionCode> ; le mineur suit les jalons. GitHub compte par fichier de
  fabrication : ne renomme jamais ce fichier, la numérotation repartirait à 1.
- Versions d'essai sur mon téléphone : identifiant fr.velogo.mobile.essai et nom « VeloGo essai », pour vivre à côté de
  la vraie. Un hook de Claude Code, déjà en place (.claude/hooks/protege_telephone.py), refuse toute commande qui
  désinstallerait l'ancienne appli (fr.velogo.app) ou la vraie (fr.velogo.mobile), ou qui effacerait des données du
  téléphone, par adb, Gradle, fastboot ou agent-device. Ne le contourne pas, et ne l'affaiblis pas sans mon accord.
- Secrets du dépôt : VELOGO_KEYSTORE (le fichier de la clé), VELOGO_KEYSTORE_PASSWORD, et MAPBOX_ACCESS_TOKEN
  (le jeton public « pk. » de mon compte Mapbox ; un jeton secret « sk. » collé par erreur doit être refusé par la
  fabrication, et signalé).

# 2. Le contexte

- Appli Android native, France uniquement (carte bornée à la France, adresses et altitudes de l'IGN), interface en
  français seulement, unités métriques, 100 % gratuite, sans compte obligatoire, sans publicité, sans statistiques
  d'usage. Les sorties restent sur le téléphone ; seules celles que je montre à mes amis en sortent (3.21). L'appli
  tutoie.
- Téléphone de référence : Xiaomi Mi 9 Lite (Android 10, MIUI 12, arm64, écran AMOLED de 1080 × 2340 à 60 Hz, puce
  graphique Adreno 616, 6 Go de mémoire ; une boussole et un gyroscope, pas de baromètre). Il a remplacé le 24/12/2026 le
  Samsung Galaxy A05s (Android 15, écran LCD 90 Hz peu lumineux, ni baromètre, ni boussole, ni gyroscope), où restent
  l'ancienne appli et mes sorties. La partie 3 ne change pas : l'appli se passe de ces capteurs et reste lisible sur un
  écran peu lumineux. Elle marche sur tous les Android depuis la version 8.0 (minSdk 26 : ne le relève pas sans
  me le dire), tablettes et pliables compris, et ses bibliothèques natives acceptent les pages mémoire de 16 Ko.
- Appli publique (Google Play et Releases GitHub) : tout ce qu'elle utilise doit être permis à une appli publique.
  Conditions relevées le 26/11/2026, à relire avant de s'y fier : OpenFreeMap (aucune limite, mention « © OpenMapTiles »
  obligatoire), IGN Géoplateforme (sans clé, « à des fins commerciales ou non » ; limites par adresse IP : géocodage 50
  demandes par seconde, autocomplétion 10, altimétrie 5), Open-Meteo (gratuit pour une appli sans publicité ni
  abonnement ; 10 000 appels par jour ; une demande pour huit lieux compte huit), CyclOSM (serveurs d'OpenStreetMap
  France : appli gratuite sans but lucratif, User-Agent complet, trafic modéré, coupure possible sans préavis),
  Mapterhorn et Protomaps (redistribution permise), GitHub (pas de limite publiée pour les Releases, mais une clause
  contre l'usage « nettement excessif »), Mapbox (partie 3.5). Si l'appli devenait payante ou avec publicité,
  Open-Meteo et CyclOSM ne seraient plus permis tels quels.
- Deux distributions, même identifiant, même clé, même code : « github » (APK des Releases ; cherche ses mises à jour ;
  demande directement à Android de ne pas la mettre en veille, autorisation REQUEST_IGNORE_BATTERY_OPTIMIZATIONS) et
  « play » (AAB pour Google Play ; aucune recherche de mise à jour, Google l'interdit ; ouvre la fiche de l'appli pour
  la batterie, sans cette autorisation). Les écrans qui diffèrent prennent la distribution en paramètre, pour être
  testés dans les deux.
- Autorisations, à ne pas élargir sans me le dire : position précise et approximative (jamais en arrière-plan),
  service de premier plan de type location, notifications, Internet, état du réseau, vibration, verrou de veille,
  commandes GPS supplémentaires (ACCESS_LOCATION_EXTRA_COMMANDS) ; REQUEST_IGNORE_BATTERY_OPTIMIZATIONS pour la version
  github seulement. ACCESS_WIFI_STATE est ajoutée par la bibliothèque de carte. Pas de sauvegarde dans le cloud
  d'Android (allowBackup=false) ; transfert d'appareil permis.
- Versions relevées le 24/12/2026 : tableau de docs/PLAN.md. Versions qui marchaient le 20/11/2026 : Kotlin 2.4.21, Android Gradle Plugin 9.5.1 (Kotlin
  intégré), Gradle 9.9.2, Compose BOM 2026.11.01 (Material 3 1.5), Navigation 3, Room 3.0 (KSP), DataStore, MapLibre
  Native Android 13.7.1 en variante OpenGL ES, Mapbox Maps SDK for Android 11.35.2 (variante ndk27), OkHttp 4.12
  (celle qu'embarque MapLibre), minSdk 26, targetSdk 37, compileSdk 37.1 (exigé par Compose 1.13), JDK 21.

# 3. Tout ce que fait l'appli, à refaire en mieux

Chaque point a été relevé dans le code de la 0.10.47. Les textes entre guillemets sont ceux de l'écran : garde-les,
sauf si tu proposes mieux.

## 3.1 Organisation

- Cinq onglets en bas : « Accueil » (ma semaine, puis mes sorties), « Itinéraires » (tracer, et mes itinéraires
  enregistrés), « Rouler » (carte, départ, enregistrement ; une case pleine au milieu), « Communauté » (3.21) et « Moi »
  (statistiques, records, segments, itinéraires ; les réglages derrière la roue dentée, en haut à droite).
- « Communauté » arrive avec son jalon, le 11. D'ici là, quatre onglets : jamais un onglet vide ni un « bientôt ».
- La carte reste en place sous les autres onglets : jamais recréée en changeant d'onglet, son rendu coupé quand elle
  est recouverte.
- « Rouler » : en haut, la pastille du GPS et la météo ; en bas, le vélo, l'itinéraire choisi et « Démarrer ». Pendant
  la sortie, l'écran « En selle » (3.3) ; une icône, en haut à droite, passe des chiffres à la carte et retour.
- « Itinéraires » : la carte et le panneau du tracé (3.6). Le marque-page de la barre de recherche ouvre « Mes
  itinéraires » (3.8).
- À la fin d'une sortie, l'appli ouvre son détail ; le retour mène à « Accueil ».
- Grands écrans (600 dp et plus) : toutes orientations, écran de données en paysage, ce qui est pensé pour un
  téléphone garde une largeur bornée, au milieu. Rien n'est perdu en tournant ou en dépliant l'écran.

## 3.2 Enregistrer une sortie

- Boutons larges, pour des gants : « Démarrer » ; pendant la sortie, « Pause » / « Reprendre » et « Terminer », à
  maintenir appuyé (un appui bref affiche « Maintiens « Terminer » appuyé pour arrêter la sortie. »).
- Service de premier plan (type location) et notification silencieuse : « Enregistrement en cours », « Sortie en
  pause » ou « À l'arrêt — reprise automatique », avec la distance et la durée, et un bouton Pause / Reprendre
  utilisable écran verrouillé. Verrou de veille pendant la sortie.
- Nom donné d'office selon l'heure du départ : « Sortie du matin » (5 h à 10 h), « Sortie de midi » (11 h à 13 h),
  « Sortie de l'après-midi » (14 h à 17 h), « Sortie du soir » (18 h à 21 h), « Sortie de nuit » ; il se renomme.
- Pause automatique (réglage, active par défaut) : à l'arrêt sous 3,6 km/h pendant 4 s, reprise au-dessus de 6 km/h.
  Même sans elle, la distance ne s'accumule pas à l'arrêt.
- Points : GPS seul, une fois par seconde ; ignorés s'ils sont moins précis que 35 m ou à plus de 120 km/h
  (parasites) ; positions vieilles de plus de 5 s écartées ; l'heure donnée par Android gardée si elle est plausible
  (de 10 s avant la réception à 1 s après ; certaines puces la donnent fausse), sinon l'heure de réception.
- Sauvegarde toutes les 8 s ou tous les 10 points. Une sortie coupée (appli tuée, téléphone redémarré) reprend toute
  seule au redémarrage du service ; à l'ouverture de l'appli, « Sortie interrompue » propose « Reprendre » ou
  « Terminer ».
- Moins de 5 points ou de 50 m : « Sortie trop courte : elle n'a pas été enregistrée. »
- Avant de démarrer : explication avant toute demande de position (à quoi elle sert, ce qui sort du téléphone, lien
  vers la politique de confidentialité) ; autorisation refusée (« Position nécessaire », vers les réglages) ;
  localisation coupée (« Localisation désactivée », « Activer ») ; GPS coupé par un mode économe (« GPS coupé »,
  « Démarrer quand même » : une détection fausse ne doit jamais bloquer) ; appareil sans GPS ; économie de batterie
  (« Enregistrer écran éteint ») ; autorisation des notifications (Android 13 et plus).
- Terminer la sortie arrête aussi le guidage ; arrêter le guidage laisse l'enregistrement continuer.

## 3.3 Écran « En selle » (le guidon)

- La vitesse en très grand (« EN PAUSE », « À L'ARRÊT » à la place de l'unité) et huit tuiles : distance, durée en
  mouvement, vitesse moyenne, vitesse max, pente (colorée au-delà de ±4 %), dénivelé positif, altitude, heure.
- En paysage : la vitesse à gauche, les tuiles à droite. La météo du moment en dessous.
- Sur la carte pendant une sortie : un rappel compact (vitesse, distance, durée).
- Réglages : écran toujours allumé, luminosité au maximum.

## 3.4 Position et GPS

- Le LocationManager d'Android seul, sans bibliothèque Google. Appel historique requestLocationUpdates(fournisseur,
  intervalle, 0, écouteur, looper), le même sur toutes les versions ; écouteurs LocationListenerCompat (avant
  Android 11, un écouteur sans onProviderDisabled plante quand on coupe la localisation).
- Position approchée en attendant les satellites (fournisseur « fused » d'Android 12 et plus, sinon « network »), pour
  la carte seulement, jamais enregistrée : quatre secondes d'avance au GPS au début ; GPS muet après avoir répondu :
  relais au bout de 30 s, seulement à 200 m près ou mieux ; position grossière seulement si le GPS n'a jamais répondu
  ou se tait depuis 5 min. Le fournisseur d'appoint n'est écouté que pendant que le GPS se tait. Un itinéraire
  « depuis ma position » s'en contente à 200 m près.
- Aide au GPS : après 20 s de recherche, au plus toutes les 10 min, sendExtraCommand force_time_injection,
  force_psds_injection et force_xtra_injection (son ancien nom). « Réinitialiser le GPS » (delete_aiding_data)
  proposé après 90 s : il coûte une recherche à froid.
- Altitude ramenée au niveau de la mer (modèle du géoïde d'Android : 449,4 m à Corte pour 500 m « GPS »).
- Sens de la marche sans boussole : cap du GPS en roulant, sinon déduit du déplacement, à l'arrêt le dernier connu ;
  au départ d'un guidage, tant qu'on n'a pas roulé, la direction de l'itinéraire.
- Pastille en haut : « GPS ±8 m » (verte ; orange au-delà de 15 m ; rouge au-delà de 35 m, où plus rien ne
  s'enregistre), « Recherche GPS » après 6 s sans position (orange si une position approchée est affichée, sinon
  rouge), « Approximatif » (seule la position approximative est permise), « GPS coupé », « Pas de GPS ».
- Feuille « Signal GPS » (un appui sur la pastille) : ce qui se passe, en clair ; satellites captés et utilisés ;
  durée de la recherche ; « Relancer le GPS », « Réinitialiser le GPS », « Ouvrir les réglages de localisation »,
  « Autoriser la position exacte » si seule la position approximative est permise.

## 3.5 Carte

- Fonds, dans la feuille « Fond de carte » :
  - « Plan », par défaut : style dessiné pour l'appli (partie 4.3), clair ou sombre, relief ombré, pistes cyclables
    en vert ;
  - « Mapbox » (styles mapbox://styles/mapbox/outdoors-v12, et dark-v11 en thème sombre) : seulement si l'appli est
    fabriquée avec le jeton, si l'appareil a OpenGL ES 3, et après l'accord de l'utilisateur ;
  - « Mapbox Satellite » (satellite-streets-v12) : seulement si la variable du dépôt MAPBOX_SATELLITE vaut « oui »
    (Mapbox refuse ses images aux comptes sans moyen de paiement ; elle n'existe pas aujourd'hui) ;
  - « CyclOSM » (serveurs d'OpenStreetMap France), « Plan IGN », « Photos aériennes » (IGN) : images assombries en
    thème sombre ;
  - « Vélo hors ligne » : la carte des régions téléchargées, sans réseau (3.14) ; choisissable une fois une région
    téléchargée.
  La feuille mène aussi aux cartes hors ligne. Chaque fond a sa mention des sources, toujours visible ; un appui sur
  elle ouvre la page de leurs droits.
- Position : un point tant que le sens de la marche est inconnu, puis une flèche, aux couleurs fixes (contour blanc :
  la teinte que MapLibre sait appliquer l'effacerait) ; cercle de précision ; une position floue (plus de 150 m)
  cadre plus large, et la carte se resserre à la première position fine.
- Boutons : « Itinéraire », « Voir tout l'itinéraire » (quand un itinéraire est affiché), « Changer de fond de
  carte », « Nord en haut » / « Carte orientée dans le sens de la marche » (choix retenu), « Recentrer sur ma
  position ».
- Boussole dessinée par l'appli (celles des moteurs de carte sont coupées), rangée sous la pastille météo sans jamais
  la chevaucher : visible dès que la carte est tournée de plus de 1,5°, et tant qu'elle tourne avec la marche ; un
  appui remet le nord en haut (et l'orientation sur « Nord en haut ») ; en guidage, elle montre seulement. Pointe
  nord en rouge.
- Trace de la sortie en rose, découpée en morceaux figés et une « queue » de 300 points : fluide après des heures.
- Pastille météo (3.13). Appui long, panneau d'itinéraire fermé : « Tracer un itinéraire jusqu'ici, depuis ta
  position ? », « Aller ici ».
- Sans autorisation de position : un encart « Où es-tu ? » (l'explication, « Autoriser la position »,
  « Confidentialité »).
- Itinéraires et traces glissés sous les noms du fond ; repères, étapes et flèche de manœuvre par-dessus.
- Tout ce qui est posé sur la carte arrête les appuis : toucher un panneau, le vide entre deux boutons ou un bouton
  grisé ne doit jamais poser un point d'itinéraire dessous.
- Mapbox, selon ses conditions (Product Terms du 20/10/2026, à relire) :
  - ses cartes seulement dans son kit (Maps SDK for Android ; un SDK de moins de douze mois est exigé), jamais dans
    MapLibre (ni tuiles ni styles Mapbox) ; les cartes hors ligne ne dépendent pas de Mapbox (ses conditions limitent
    le hors-ligne à ses propres tuiles, 750 paquets au plus) ;
  - jamais le fond par défaut sans que je le demande : c'est le seul service de l'appli qui peut devenir payant
    (sans moyen de paiement, mon compte est limité à 100 appareils par mois ; chaque appareil qui affiche une carte
    Mapbox dans le mois compte) ; le Navigation SDK de Mapbox n'est pas utilisé (payant au-delà de 100 utilisateurs) ;
  - le kit ne démarre que quand un fond Mapbox va s'afficher (ses initialisations automatiques retirées du manifeste),
    jamais au lancement de l'appli ;
  - avant la première carte, une fenêtre dit ce que Mapbox reçoit, avec l'interrupteur « Envoyer mes statistiques à
    Mapbox », éteint au départ ; ce choix est donné au kit avant qu'aucune carte ne soit créée, et l'accord n'est
    retenu qu'une fois ce choix relu dans le kit ; il se change ensuite par le bouton ⓘ de Mapbox. Ce que le kit
    envoie : toujours, à la création d'une carte, un décompte avec un identifiant d'installation tiré au hasard ;
    seulement statistiques acceptées, un événement de chargement (modèle, opérateur, réseau, batterie, écran) et les
    positions ;
  - logo, bouton ⓘ, « © Mapbox », « © OpenStreetMap » et « Improve this map » toujours visibles (à la place de la
    mention que l'appli écrit pour les autres fonds) ;
  - la position est donnée au kit par l'appli (le kit n'écoute pas le GPS) ; carte à plat (projection Mercator : les
    fonds Mapbox s'ouvrent en globe vus de loin) ; noms en français ; tracés sous le dernier bloc de noms (ses fonds
    ont du texte au milieu des routes) ; en suivi, on zoome au doigt sans quitter le suivi, faire glisser la carte
    l'arrête ;
  - un « fusible » repasse au plan après deux affichages Mapbox interrompus d'affilée (un plantage du code natif
    rouvrirait sinon l'appli sur une carte qui plante, à chaque lancement) ;
  - si Mapbox refuse d'envoyer un fond (401, 403, 429), retour au plan avec un message, et le réglage revient au plan ;
  - jamais d'adresse de tuile dans le journal (elle peut porter le jeton) : seulement le nom du jeu de tuiles ;
  - question non tranchée, à poser à Mapbox : son § 1.2.2 (licence payante pour les applis « related to vehicle
    usage ») vise-t-il une appli de vélo ?

## 3.6 Créer un itinéraire au doigt

- Panneau posé sur la barre d'onglets : en titre la loupe « Chercher un lieu », le menu ⋮ et fermer ; puis les
  chiffres du tracé ou la consigne (« Touche la carte pour placer le départ. ») ; trois pastilles : le vélo (« Vélo de
  route », « VTC · Gravel », « VTT »), la préférence (« Le plus sûr », par défaut et retenu ; « Le plus rapide » ;
  « Peu de dénivelé ») et « Boucle » ; deux boutons : « Enregistrer », « Démarrer le guidage ».
- Un appui sur la carte pose un point ; le premier est le départ. Chaque point est relié au précédent par un tronçon
  calculé sur le téléphone par BRouter, dessiné dès qu'il est prêt (en ligne droite avant) ; les chiffres
  s'additionnent. Tronçons gardés en mémoire (240 au plus) : déplacer un point ne refait que les deux qui changent.
- Une fois le tracé resté tel quel 350 ms, l'itinéraire entier est calculé par les mêmes points (consignes, noms de
  rue, profil) : alors seulement « Enregistrer » et « Démarrer le guidage » s'allument. Tout changement annule le
  calcul en cours, et le moteur s'arrête vraiment. Mis bout à bout, les tronçons annoncent la même distance que
  l'itinéraire entier.
- Un point posé s'appelle « Point sur la carte », puis prend le nom de l'adresse la plus proche (IGN) si le réseau
  répond.
- Toucher un point le nomme (« Départ · <adresse> », « Étape 2 · … », « Arrivée · … », ou « Départ » seul sans
  adresse) et propose « Déplacer » / « Supprimer ». Toucher le tracé : « Touche l'endroit par où passer. » (une étape
  insérée là). Un appui long ajoute toujours un point au bout, même sur le tracé. 60 points au plus, annoncé à
  l'écran.
- « Annuler le dernier geste » et « Rétablir » : deux boutons posés sur la carte.
- Menu ⋮ : « Partir de ma position », « Inverser le sens », « Tout effacer » (qui s'annule), « Partager
  l'itinéraire », guidage vocal oui ou non, « Mes itinéraires », « Importer un fichier GPX ».
- Boucle (deux points au moins) : après le dernier point, l'itinéraire revient au départ ; les points sont numérotés
  sur la carte, dans l'ordre où l'itinéraire y passe (images dessinées par l'appli, de 1 à 59 : tous les fonds n'ont
  pas de police).
- Chiffres : distance, durée, dénivelé positif. La durée vient du modèle de BRouter avec la puissance de l'« Allure »
  (Tranquille 100 W, Normale 140 W, Sportive 190 W).
- « Détails » (ou la poignée) déplie : profil d'altitude, nature des voies (« Pistes cyclables », « Petites routes »,
  « Routes », « Grands axes », « Chemins », dont non revêtu), météo du trajet.
- Retour au départ : un itinéraire qui s'éloigne de plus de 500 m, repasse à moins de 200 m de son départ et continue
  encore au moins 1 km est signalé (« Repasse par le départ après 29 km, puis continue 11 km. »), avec « Arrêter au
  départ » : un tracé devient une boucle ; un trajet enregistré est coupé (durée au prorata de la distance, dénivelé
  au prorata du profil gardé) et remplace l'ancien après confirmation. Jamais pour une boucle (un « huit » a le droit
  de repasser par son départ) ; s'il y a plusieurs passages, le dernier compte. Origine : un trajet annoncé 40 km
  pour 31 roulés, dont les 11 derniers kilomètres étaient cachés sous le premier passage.
- Loupe : recherche d'adresses et de lieux de l'IGN (France seulement, les lieux proches du centre de la carte
  d'abord), avec un nouvel essai automatique et « Réessayer » ; le lieu touché devient le point suivant ; sur une
  carte vierge, l'itinéraire part de ma position.
- Un tracé posé au doigt ne fait pas bouger la carte ; elle ne se cadre d'elle-même que sur un trajet rouvert ou un
  lieu cherché.
- Fermer le panneau garde le tracé (et son historique) jusqu'à la fermeture de l'appli ; « Aller ici » repart d'une
  carte vierge (l'ancien tracé revient en annulant) ; un lieu cherché s'ajoute au bout du tracé en cours.
- Un fichier GPX importé se suit à la ligne, sans consignes de virage.
- Sans la carte hors ligne de la zone : « Il manque la carte hors ligne de cette zone. », avec le chemin vers les
  cartes hors ligne (BRouter lit les données d'itinéraire des régions téléchargées).

## 3.7 Guidage

- « Démarrer le guidage » propose aussi d'enregistrer la sortie (« Enregistrer aussi la sortie ? » : sans
  enregistrement, le guidage s'arrête dès que l'appli n'est plus affichée).
- Vue de guidage : carte dans le sens de la marche, inclinée à 50°, rapprochée, position vers le bas de l'écran ; un
  gros « Recentrer » dès qu'on a déplacé la carte.
- Bandeau sous la barre du haut : flèche et distance de la prochaine manœuvre (arrondie à 10 m sous 95 m, à 50 m sous
  950 m, puis en kilomètres), nom de la rue (« À gauche · Rue de la Gare » ; au giratoire, « 2e sortie · … »), deux
  manœuvres enchaînées (« …, puis … »), distance et temps restants ; hors itinéraire : « Hors itinéraire »,
  « Rejoins le tracé (à 60 m) », « Nouvel itinéraire si tu continues », « Calcul d'un nouvel itinéraire… » ; l'arrivée ;
  la croix arrête le guidage (pas l'enregistrement).
- Voix (désactivée par défaut ; synthèse vocale d'Android ; la musique baisse le temps de la phrase) : « Dans
  150 mètres, tourne à gauche, rue de la Gare » ; « D 81 » se dit « départementale 81 » ; « Tu t'écartes de
  l'itinéraire. », « Nouvel itinéraire. », « Tu es à destination. ». Vibration à chaque consigne et en sortant de
  l'itinéraire (réglage, activée par défaut).
- Hors itinéraire à 40 m, puis recalcul vers l'arrivée. Un trajet enregistré ou un GPX importé n'est jamais
  recalculé (recalculer vers l'arrivée d'une boucle la réduirait à rien) : l'appli prévient seulement.
- Position posée sur le tracé à moins de 25 m (ou d'une fois et demie la précision du GPS, sans dépasser 40 m), dans
  la direction du tracé, en cherchant autour de l'endroit où en est le suivi (sur un aller-retour, la flèche regarde
  du bon côté) ; au-delà, la vraie position, pour que l'écart se voie. Rien n'est changé à ce qui est enregistré.
- Partie parcourue grisée (un second trait, envoyé par morceaux de 250 segments, et non un dégradé : MapLibre le
  dessine dans une texture de 256 points, flou sur un long itinéraire) ; flèche de la prochaine manœuvre dessinée sur
  la carte.
- Noms de rue lus dans les tuiles de la carte hors ligne (couche roads, champs name et ref, zoom 15), car BRouter
  n'en a pas : sondes tous les 13 m sur les 90 m qui suivent la manœuvre (150 m après un giratoire, dont la consigne
  est à l'entrée de l'anneau) ; voie nommée la plus proche à moins de 14 m, dans la direction du tracé à 35° près ;
  nom retenu s'il rallie au moins un tiers des sondes ; quais de gare, escaliers, voies ferrées et bacs écartés ;
  sinon, pas de nom ; deux consignes enchaînées restent sans nom.
- Le guidage s'arrête avec la sortie ; les mises à jour de son état ne valent que pour l'itinéraire suivi (sinon un
  guidage arrêté depuis un autre fil pouvait revenir).

## 3.8 Mes itinéraires

- Les itinéraires enregistrés, les plus récents d'abord : vignette du tracé (allégé à 90 points et préparé en tâche
  de fond : la liste ne charge pas les tracés, qui pèsent des centaines de Ko), distance, durée, dénivelé, vélo, date.
  Liste vide : « Aucun itinéraire enregistré », « Créer un itinéraire ».
- Un appui rouvre le trajet sur la carte (si un guidage est en cours, une confirmation dit qu'il s'arrêtera ; une
  sortie en cours continue). Menu de chaque ligne : « Partager », « Renommer », « Supprimer » (confirmation).
- Fermer un trajet rouvert (ou un GPX importé) le range : le bouton « Itinéraire » rouvre ensuite le tracé au doigt
  laissé de côté, ou une carte vierge.
- Enregistrés au dixième de mètre (six décimales ; à cinq, un trajet de 2,4 km se rouvrait à 2,5 km) : relus, ils
  gardent leur longueur exacte, leurs consignes et leurs noms de rue. Un trajet illisible le dit et peut être
  supprimé.

## 3.9 Partager un itinéraire

- Une affiche de 1080 × 1350 dessinée par l'appli : fond de carte photographié hors écran (carte hors ligne comprise ;
  s'il n'arrive pas en 12 s, le tracé seul), tracé, profil d'altitude, distance, dénivelé, durée estimée, logo,
  « Itinéraire préparé avec VeloGo » ; titre et deuxième ligne modifiables (« Dimanche 9 h, devant la mairie ») ;
  envoyée en JPEG avec une légende par le partage d'Android ; ou « Envoyer plutôt le fichier GPX ». Depuis le
  panneau d'itinéraire et depuis « Mes itinéraires ». Fichiers partagés gardés un jour (l'appli qui les reçoit doit pouvoir
  les lire après coup).

## 3.10 Accueil et détail d'une sortie

- « Accueil » : la semaine en cours (distance, nombre de sorties, durée, dénivelé), la prochaine sortie de groupe
  (jalon 11), puis mes sorties en grandes cartes, les plus récentes d'abord. La liste par mois (vignette, date, heure,
  distance, dénivelé), « Statistiques » et « Segments » s'ouvrent depuis « Moi ».
- Détail : carte de la trace ; date, heures de départ et d'arrivée ; distance, durée en mouvement, temps total,
  vitesses moyenne et max, dénivelés positif et négatif, altitudes min et max ; l'origine de l'altitude (« recalée
  sur le relief IGN », « issue du relief hors ligne », « mesurée au GPS seul : dénivelé approximatif ») ; graphiques
  d'altitude et de vitesse, où le doigt glissé lit les valeurs et montre le point sur la carte ; « Records et
  segments » : « Ton meilleur temps sur 10 km » quand cette sortie détient le record d'une distance (s'il y avait
  quelque chose à battre), et chaque segment parcouru avec son rang (« 2e temps sur 7 passages », « Premier
  passage ») ; actions : partager la trace GPX, renommer, « Créer un segment… », « Enregistrer le GPX… », supprimer
  (confirmation).

## 3.11 Statistiques et records

- Semaine, mois, année, depuis le début : la distance par période en barres ; sorties, distance, durée, dénivelé,
  vitesse moyenne, plus longue sortie ; comparaison avec la période précédente (« 12 km de plus que la semaine
  précédente »).
- Records, chacun avec « Voir la sortie » : plus longue sortie, plus gros dénivelé, plus longtemps en selle, meilleure
  moyenne (sorties de 10 km et plus), vitesse la plus haute, point le plus haut.
- Meilleurs temps sur 5, 10, 20, 30, 50, 80 et 100 km, cherchés dans chaque sortie par fenêtre glissante : temps réel
  écoulé, arrêts compris (impossible à « améliorer » en s'arrêtant), avec la vitesse et la date.
- Calculés une fois par sortie terminée, en tâche de fond, et rangés en base ; chaque sortie retient la version du
  calcul : changer de version fait tout recalculer au lancement suivant.

## 3.12 Segments

- Un segment est un bout de route choisi sur le profil d'altitude d'une sortie (« Créer un segment… » : début et fin
  au doigt, des boutons pour ajuster, 200 m au moins, un nom proposé d'après la pente, « Côte de 3,5 km »,
  « Descente de 850 m » ou « Segment de 1,8 km », que je peux changer). Les chiffres annoncés pendant le choix sont
  ceux du segment créé (même calcul).
- Il est aussitôt cherché dans toutes les sorties dont l'emprise le contient, puis dans chaque nouvelle sortie :
  reconnu à 30 m près, dans le sens du tracé, en entier, avec au plus 80 m hors du tracé (tunnel, GPS qui décroche),
  en avançant dans une fenêtre juste devant la position (pour ne pas sauter d'un lacet à l'autre) ; heures d'entrée
  et de sortie interpolées ; temps réel écoulé.
- « Mes segments » : nom, distance, dénivelé et pente moyenne, record, nombre de passages. Détail : carte, profil,
  record, dernier passage, tous les passages classés (date, vitesse ; un appui ouvre la sortie), renommer, supprimer
  (les sorties ne sont pas touchées).

## 3.13 Météo

- Open-Meteo avec les modèles de Météo-France (models=meteofrance_seamless : AROME 1,5 km, puis ARPEGE) : gratuit,
  sans clé ni compte, licence CC BY 4.0 (mention et lien). L'API de Météo-France elle-même demande un compte :
  écartée. Position envoyée arrondie à deux décimales (environ un kilomètre).
- Pastille sur la carte (ciel, température, vent) et ligne sous les données. Feuille « Météo » : maintenant (ciel,
  température, ressenti, vent, rafales, direction, et vent « de face », « de dos » ou « de côté » selon ma direction) ;
  pluie des deux prochaines heures, par quart d'heure ; heure par heure sur 24 h (passage au lendemain marqué) ; et
  le long de l'itinéraire préparé ou suivi.
- Le long d'un itinéraire : départ « Maintenant » ou à l'une des heures rondes proposées ; au départ, à quelques
  points du parcours et à l'arrivée, avec l'heure de passage estimée d'après mon allure et le relief (pas au prorata
  de la distance) ; un résumé (« 11 à 14° · vent de face 15 km/h · pluie vers 15:30 (km 24) ») ; en guidage, « Sur la
  suite du trajet ». Demandée seulement quand on la regarde : pendant qu'on trace au doigt, l'itinéraire change à
  chaque point, et une demande par point épuiserait le quota.
- Mémoire : rien n'est redemandé avant 10 min ou 4 km ; sans réseau, les dernières prévisions servent tant qu'elles
  couvrent l'heure qu'il est (gardées sur le disque).
- La météo n'allume jamais le GPS : elle prend la dernière position connue.
- Alerte pluie (réglage) pendant une sortie ou un guidage : mise à jour toutes les 2 min (le réseau toutes les 10),
  alerte quand la pluie est à moins de 30 min, une seule fois par averse (et pas plus d'une fois par 45 min), jamais
  pour une averse déjà en cours au départ ; vibration et notification silencieuse, et la voix si le guidage vocal est
  activé. Jamais de son de notification.
- Piège : chez Open-Meteo, la pluie datée de 15 h est celle tombée entre 14 h et 15 h ; l'appli la ramène au début
  de la période.

## 3.14 Cartes hors ligne

- Écran « Cartes hors ligne » : la liste des régions (catalogue.json de la Release « cartes » de ce dépôt, partie
  4.2), leur taille, la date des données OpenStreetMap ; télécharger, suivre l'avancement, annuler ; « Installée »,
  « Mise à jour disponible » (avec sa taille), supprimer (confirmation) ; place occupée et place libre ; emplacement
  des prochains téléchargements (téléphone ou carte SD) ; « Wi-Fi uniquement » (activé par défaut) ; « Actualiser la
  liste ». Après le premier téléchargement : « La carte hors ligne est prête », « Utiliser la carte hors ligne ».
- Fichiers rangés dans le dossier privé de l'appli sur le stockage partagé ou la carte SD (getExternalFilesDirs),
  avec une notice .json par fichier vérifié (empreinte, taille).
- Téléchargements confiés au DownloadManager d'Android (reprise après coupure, attente du Wi-Fi, notification), puis
  empreinte SHA-256 vérifiée. L'attente est expliquée avec sa raison, que les Android récents ne donnent pas
  (STATUS_PENDING sans plus) : pas de réseau, itinérance, ou « En attente du Wi-Fi. Pour télécharger avec ton forfait,
  désactive « Wi-Fi uniquement » en bas de la page. » Changer « Wi-Fi uniquement » redemande les téléchargements pas
  encore commencés (l'ancien retiré d'abord : Android efface son fichier, qui porte le même nom) ; ceux qui ont
  commencé gardent leur règle.
- Une région = fond Protomaps (zooms 0 à 15) + surcouche vélo (zooms 6 à 14) + relief Mapterhorn (zooms 0 à 12) +
  données d'itinéraire BRouter en carrés d'un degré, partagés entre régions voisines et supprimés quand plus aucune ne
  s'en sert. Plus une vue d'ensemble de la France.
- Affichage sans réseau : le style embarqué pointe vers une adresse fictive (https://hors-ligne.velogo.invalid/…), à
  laquelle un intercepteur OkHttp, installé dans le client réseau de MapLibre, répond depuis les fichiers PMTiles du
  téléphone (tuile absente = 404, plage de polices absente = réponse vide). Pas de pmtiles:// dans MapLibre : il ne
  sait pas réunir plusieurs régions dans une même source. Fond hors ligne affiché : MapLibre.setConnected(true), sinon
  il attend le réseau.
- Les mêmes fichiers servent à l'altitude sans réseau, aux noms de rue du guidage et au calcul des itinéraires.

## 3.15 Altitude et dénivelé

- Sans baromètre : altitude GPS ramenée au niveau de la mer et lissée (filtre de Kalman réglé par balayage sur des
  sorties simulées), seuil de dénivelé de 8 m. Dans une région téléchargée, l'affichage suit le relief hors ligne
  (seuil de 2 m ; zoom 12, environ 13 m par pixel, à moins d'un mètre du service de l'IGN sur les points vérifiés) ;
  la trace enregistre toujours l'altitude GPS, qui sert au recalage.
- À la fin d'une sortie, l'altitude est remplacée par celle du relief : service d'altimétrie de l'IGN si le réseau
  répond (réglage, activé par défaut), sinon relief des cartes hors ligne, en gardant viaducs et tunnels grâce à
  l'altitude GPS ; sans réseau ni carte, l'altitude GPS est gardée et le recalage retenté aux lancements suivants.

## 3.16 Réglages, liste exacte

- En tête, dans la version github : « VeloGo x.y.z est disponible » et « Télécharger », quand une mise à jour existe.
- Pendant la sortie : « Pause automatique » (oui), « Écran toujours allumé » (oui), « Luminosité au maximum » (non).
- Cartes : « Cartes hors ligne ».
- Itinéraires et guidage : « Guidage vocal » (non), « Vibration » (oui), « Allure » (Tranquille, Normale, Sportive).
- Météo : « Afficher la météo » (oui), « Alerte pluie » (oui).
- Affichage : thème Automatique, Clair ou Sombre.
- Altitude et dénivelé : « Recaler sur le relief IGN en ligne » (oui).
- Mes données : « Sauvegarder mes sorties » (ZIP de fichiers GPX 1.1, un par sortie, un <trkseg> par morceau entre
  deux pauses, une balise <src> pour l'origine de l'altitude ; rangé où je veux par le sélecteur de fichiers
  d'Android, sans autorisation de stockage) et « Importer des sorties » (ZIP de VeloGo ou GPX d'une autre appli,
  vitesses recalculées ; sans doublon : même départ à une minute près ; bilan : sorties ajoutées, déjà présentes,
  illisibles ; meilleurs temps et segments recalculés pour les nouvelles).
- Fiabilité de l'enregistrement : économie de batterie (état et bouton), « Samsung : jamais en veille » (ouvre la
  liste de Samsung ; sur les Samsung seulement), notification (Android 13 et plus).
- VeloGo : la version ; « Vérifier » et « Vérifier automatiquement » (au lancement, au plus deux fois par jour) dans
  la version github, « Les mises à jour arrivent par Google Play. » dans l'autre ; « Confidentialité » ; « Sources et
  licences ».
- Retenus ailleurs : le fond de carte, l'accord pour Mapbox, l'orientation de la carte, le vélo et la préférence
  d'itinéraire, l'emplacement des cartes hors ligne et « Wi-Fi uniquement ».

## 3.17 Confidentialité et mentions

- docs/CONFIDENTIALITE.md est la seule source (partie 4.5) : recopié dans l'appli à la fabrication et affiché dans
  Réglages > Confidentialité (titres, paragraphes et listes seulement).
- Avant de demander la position, l'appli dit à quoi elle sert et ce qui sort du téléphone (vers Open-Meteo et l'IGN,
  sans nom ni identifiant), avec le lien vers la politique.
- « Sources et licences » : chaque carte, chaque donnée et chaque logiciel, avec sa licence et un lien ; la police ; les
  icônes ; et l'avertissement « Sur la route » (les cartes et les itinéraires d'OpenStreetMap peuvent
  être incomplets ou dépassés ; sur place, la signalisation et le code de la route font foi ; ne pas manipuler le
  téléphone en roulant).
- Mentions des cartes cliquables (page des droits) ; lien vers Open-Meteo sous la météo.

## 3.18 Mises à jour

- Version github : elle lit https://api.github.com/repos/<ce dépôt>/releases?per_page=30, ignore les brouillons, garde
  les Releases dont l'étiquette est exactement vX.Y.Z et qui ont un fichier .apk, prend le plus grand Z et le propose
  s'il dépasse son versionCode. Au lancement au plus deux fois par jour, ou à la demande ; l'installation reste
  manuelle (le lien de l'APK, puis la confirmation d'Android). La Release « cartes » est ignorée (son étiquette ne
  suit pas ce modèle). Une Release vX.Y.Z est proposée à tous, même marquée « pre-release » : d'où mon « publie ».
- Version play : aucune recherche.

## 3.19 Identité (retenue le 24/12/2026)

- Le style est décrit dans `docs/STYLE.md`, avec les images des écrans dans `docs/maquettes/`. Pour l'apparence, c'est lui
  qui fait foi.

- Mon logo (partie 4.7) : vert foncé #014A38, vert vif #01CD95, rose #E70180 ; toujours posé sur une plaque claire
  (son vert foncé ne se lit pas sur fond sombre).
- Couleurs de fonction : le vert vif pour agir et pour « Rouler » ; le rose pour la trace, le profil, « Terminer » et la
  pente qui monte ; le bleu #1565C0 pour l'itinéraire à suivre (la seule teinte qui tranche sur tous les fonds de carte)
  et pour la pluie ; le jaune pour le maillot du premier, nulle part ailleurs ; l'ambre pour ce qui demande attention ;
  le rouge pour les erreurs et la pointe nord de la boussole.
- Ma dernière consigne de style : « qu'elle fasse moins application IA, je veux vraiment que ça reste pro » : ni
  verre, ni dégradés, ni reflets, ni pilules partout, ni textes d'aide bavards. Police Archivo (OFL) pour les textes et
  les chiffres, icônes Material Symbols (Apache 2.0) ; polices et icônes sous licence libre seulement.
- Chiffres lisibles d'un coup d'œil au soleil sur un écran LCD peu lumineux ; cibles d'au moins 48 dp, bien plus
  grandes pendant la sortie.
- Applis que je trouve belles : Strava, Revolut, Spotify, Apple Music et Plan. Reprendre leur clarté et leurs gestes,
  jamais leur identité.
- Écartées : les pistes « Carte », « Compteur » et « Atelier », trop proches de mon ancienne appli.

## 3.20 Fabrication et vérifications

- À chaque envoi sur une branche de travail : tests ; lint des deux versions ; APK signé et AAB (même signature
  vérifiée, bibliothèques natives compatibles avec les pages de 16 Ko, jeton Mapbox présent quand il doit l'être et
  seulement alors) ; essai des deux versions sur un émulateur Android 15, la version play étant l'APK que l'outil de
  Google (bundletool) tire de l'AAB, comme le fait le Play Store (un itinéraire y est calculé : un AAB range à part
  les profils de BRouter, et leur absence ne se verrait ni au démarrage ni sur la carte) ; puis, seulement si tout a
  réussi et après mon « publie », publication de la Release (APK et AAB) avec les notes de docs/NOUVEAUTES.md (sa
  première section).
- Mentions dans le message du dernier commit envoyé : « [sans publication] » (tout tourne, rien n'est publié),
  « [skip ci] » (rien ne tourne), « [essai mapbox] » (l'émulateur affiche vraiment une carte Mapbox ; chaque émulateur
  compte comme un appareil sur les 100 du mois : seulement quand le moteur Mapbox change ; sans cette mention, l'essai
  vérifie que les fonds sont proposés et l'accord demandé, puis annule).
- Émulateur avec le moteur graphique ANGLE (-gpu swangle_indirect) : avec le rendu logiciel par défaut, les textes et
  la position des cartes MapLibre ne s'affichent pas.
- Le scénario d'essai (un script, à écrire) déroule une sortie simulée à Corte (positions envoyées par le fournisseur
  de test d'Android), le GPS muet, la boussole, la pause automatique, les fonds de carte, le téléchargement d'une
  région, un itinéraire vers un lieu cherché, le guidage, les trajets, puis en mode avion la carte, l'altitude, le
  tracé au doigt et le guidage, « Terminer » sans avoir arrêté le guidage, la reprise après arrêt forcé, la première
  ouverture, la version play installée par-dessus. Captures d'écran et film du démarrage d'une sortie (Google Play
  demande une vidéo du service de premier plan) publiés avec la fabrication. Il retrouve les éléments par leur texte
  ou leur description, vérifie un itinéraire à l'écran (points bleus comptés), et écarte les pannes de l'émulateur
  sans jamais masquer une panne de l'appli (partie 5).
- Mémoire des téléchargements d'une fabrication à l'autre (cache GitHub), écrite avant toute étape qui reçoit le mot
  de passe de la clé, jamais avec lui.
- Écrans vérifiables sans téléphone : chaque écran a une version « contenu », sans accès aux données, rendue en image
  au format du Mi 9 Lite (clair, sombre, tablette) ; les calculs testés sur l'ordinateur ; les
  itinéraires calculés pour de vrai sur des données réelles (partie 4.8).
- L'ancienne appli avait 567 tests (208 sur les calculs, 16 sur les itinéraires, 343 sur l'appli) : fais au moins
  aussi bien.

## 3.21 Communauté (jalon 11, après la version 1.0)

Retenue le 24/12/2026, avec un compte facultatif puisque le classement et ses maillots en dépendent. Je le confirme au
début du jalon : aucun compte ni serveur n'est créé avant.

- Toute l'appli marche sans compte. L'onglet montre alors « Roule avec tes amis », avec « Créer mon compte » et « Continuer
  sans compte ».
- Mes sorties sont privées (« Toi seul ») tant que je ne les montre pas (« Montrer à mes amis »), sortie par sortie. Le
  départ et l'arrivée sont coupés de la trace sur le téléphone, avant l'envoi : le serveur ne les reçoit jamais.
- Un ami est accepté des deux côtés. L'appli ne propose aucun compte inconnu, n'envoie aucune notification non demandée, et
  le fil s'arrête aux sorties des 7 derniers jours (« Tu as tout vu »).
- « Fil » : les sorties de mes amis, avec « Dring » (une sonnette, pour dire bravo) et des commentaires.
- « Sorties » : proposer une sortie (date, heure, lieu, itinéraire, allure) et s'inscrire (« Je viens »).
- « Classement » : entre amis, sur la semaine, remis à zéro le lundi. Trois maillots : la distance (jaune), la montée
  (chevrons roses), la régularité (bandes vertes). Qui porte le jaune le garde à côté de son nom dans tout l'onglet.
- « Maillot Jaune » est une marque du Tour de France : ces mots n'apparaissent ni dans l'appli ni dans sa fiche. Le dessin
  d'un maillot uni et le mot « Distance » suffisent.
- Le compte : un pseudo, 15 ans ou plus, des conditions acceptées avant de montrer quoi que ce soit ; signaler et bloquer
  une personne, une sortie ou un commentaire (c'est moi qui traite les signalements) ; supprimer son compte dans l'appli et
  depuis une page web.
- Le serveur : gratuit. Piste relevée le 24/12/2026, l'offre gratuite de Supabase : 50 000 utilisateurs actifs par mois,
  500 Mo de base, 1 Go de fichiers, mise en pause après une semaine sans activité. Les traces y vont allégées.
- À relire au début du jalon : le projet de loi sur les réseaux sociaux présenté le 17/12/2026 (certains interdits avant
  13 ans, accord des parents jusqu'à 15 ans, visé pour le 01/04/2027) ; les règles de Google Play sur les contenus des
  utilisateurs, la suppression des comptes et la sécurité des données ; la protection des données personnelles. La
  politique de confidentialité (4.5) est complétée avant l'ouverture.

# 4. Ce qu'il faut recréer autour de l'appli

## 4.1 Le moteur d'itinéraire BRouter

- BRouter 1.7.11, du 18/12/2026 (https://github.com/abrensch/brouter, licence MIT), calculé sur le téléphone. Il n'est pas publié sur
  Maven : copie ses sources dans un module (brouter-util, brouter-codec, brouter-expressions, brouter-mapaccess et
  brouter-core, sans leurs tests), avec un README qui dit d'où elles viennent et ce qui a changé.
- Deux écarts avec l'original :
  1. btools/mapaccess/NodesCache.java, méthode fileForSegment : chercher les données par carrés d'un degré
     (« dalle-E8_N42.rd5 ») au lieu des dalles de 5° (« E5_N40.rd5 ») ; les fichiers gardent le format d'origine
     (partie 4.2) ;
  2. une petite classe ajoutée dans le paquet btools.router, pour lire depuis notre code les consignes de changement
     de direction et les attributs des voies, que BRouter garde internes à son paquet.
- Profils fastbike.brf (vélo de route), trekking.brf (VTC et gravel), mtb.brf (VTT) et lookups.dat, du même dépôt,
  dans les ressources ; la version de lookups.dat (11.3 dans la 1.7.11 : « ---lookupversion:11 »,
  « ---minorversion:3 » ; 11.2 dans la 1.7.10) doit être celle des données publiées sur brouter.de. La fabrique des
  cartes compare les deux et refuse de publier si elles diffèrent : dans l'en-tête d'un .rd5, les 16 bits de version du
  deuxième entier portent la version mineure, ceux des autres la version principale. Si les données n'ont pas suivi,
  garde la 1.7.10.
- Paramètres donnés au profil, toujours numériques :
  - route : « Le plus rapide » consider_traffic 0.1 ; « Le plus sûr » consider_traffic 1 ; « Peu de dénivelé »
    consider_traffic 0.3 et montées renchéries (uphillcost 110, uphillcutoff 0.5, downhillcost 80, downhillcutoff 0.5) ;
  - VTC et gravel : rapide ignore_cycleroutes 1 ; sûr avoid_unsafe 1 et consider_traffic 1 ; peu de dénivelé les
    mêmes montées renchéries et ignore_cycleroutes 1 ;
  - VTT : rapide rien ; sûr avoid_unsafe 1 ; peu de dénivelé hills 2 ;
  - toujours bikerPower = la puissance de l'« Allure » (100, 140 ou 190 W) ; consignes demandées avec
    turnInstructionMode 2.
- R8 doit garder btools.** entier : BRouter crée des classes par leur nom.
- Un calcul doit pouvoir s'annuler pour de bon (le moteur s'arrête), qu'il soit en attente ou en cours, sans gêner le
  suivant.

## 4.2 La fabrique des cartes hors ligne

Un workflow GitHub Actions (gratuit dans un dépôt public), lancé à la main, le 4 de chaque mois (un rendez-vous ne
tourne que sur la branche par défaut) et à chaque envoi qui change ce qui entre dans les cartes. Il publie tout dans
une Release « cartes » de ce dépôt. Aucun téléchargement en masse sur des serveurs de tuiles : on lit des fichiers
prévus pour cela. GitHub arrête les rendez-vous d'un dépôt public resté 60 jours sans activité : à chaque passage, la
fabrique note la date des cartes dans le dépôt, ce qui le garde actif.

- 13 régions de France métropolitaine : Auvergne-Rhône-Alpes, Bourgogne-Franche-Comté, Bretagne, Centre-Val de Loire,
  Corse, Grand Est, Hauts-de-France, Normandie, Nouvelle-Aquitaine, Occitanie, Pays de la Loire,
  Provence-Alpes-Côte d'Azur, Île-de-France. Pour chacune : son contour (région + 12 km de marge, en GeoJSON), son
  emprise et la liste de ses carrés d'un degré.
- Étapes :
  1. le dernier basemap Protomaps (liste des fabrications : https://build-metadata.protomaps.dev/builds.json ;
     fichier : https://build.protomaps.com/<fabrication>) ;
  2. la surcouche vélo : Planetiler (0.10.2 aujourd'hui) avec un profil Java exécuté tel quel
     (java -cp planetiler.jar Profil.java), sur l'extrait OpenStreetMap de la France
     (https://download.geofabrik.de/europe/france-latest.osm.pbf, en secours
     https://download.openstreetmap.fr/extracts/europe/france-latest.osm.pbf), zooms 6 à 14, trois couches :
     « itineraires » (itinéraires cyclables balisés : EuroVelo, véloroutes nationales, régionales, locales, VTT),
     « voies » (aménagements cyclables, revêtements, difficulté VTT, voies interdites aux vélos), « points » (points
     d'eau, ateliers de réparation, magasins, abris, toilettes, cols…) ;
  3. pour chaque région, avec l'outil pmtiles (go-pmtiles 1.31.2 aujourd'hui) : « pmtiles extract » du basemap
     (zoom 15 au plus), de la surcouche, et du relief Mapterhorn (https://download.mapterhorn.com/planet.pmtiles,
     zoom 12 au plus), selon le contour ;
  4. la vue d'ensemble de la France : fond zooms 0 à 8 et relief 0 à 7, emprise -5.6,41.2,9.8,51.3 ;
  5. les données d'itinéraire : les dalles de 5° de https://brouter.de/brouter/segments4/<E5_N40>.rd5, retéléchargées
     seulement si elles ont changé, redécoupées en carrés d'un degré (« dalle-E8_N42.rd5 ») ;
  6. catalogue.json (version du format, date, sources, fichiers de la France, carrés, régions avec leurs fichiers,
     tailles et empreintes SHA-256), publié, puis suppression des anciennes versions des fichiers.
- Format .rd5, pour le découpage (à vérifier dans btools.mapaccess.PhysicalFile et OsmFile) : 200 octets d'en-tête
  (25 entiers de 8 octets : la position de fin de chaque bloc sur 48 bits et la version sur 16 bits) ; puis les 25
  blocs d'un degré, chacun un index de 32 × 32 positions suivi de ses « micro-caches » ; en queue : date de création,
  somme de contrôle de l'en-tête, somme de contrôle de l'index de chaque bloc, type d'altitude. Somme de contrôle :
  CRC-32 classique, sans l'inversion finale. Chaque bloc se recopie tel quel dans un fichier qui ne contient que lui.
- Les fichiers publiés portent le début de leur empreinte dans leur nom : une régénération ne casse jamais un
  téléchargement en cours. Moins de 2 Gio par fichier (limite des Releases).
- Mentions jointes aux cartes : données © les contributeurs d'OpenStreetMap (ODbL), fond Protomaps, relief Mapterhorn
  (IGN, Licence Ouverte 2.0), BRouter.

## 4.3 Les styles de carte

Deux styles MapLibre, chacun en clair et en sombre, fabriqués par un petit script à partir d'une même palette et
embarqués dans l'appli :
- « Plan » (en ligne) : tuiles vectorielles d'OpenFreeMap (source https://tiles.openfreemap.org/planet, schéma
  OpenMapTiles, zooms 0 à 14), polices d'OpenFreeMap (https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf),
  relief ombré de Mapterhorn (https://tiles.mapterhorn.com/{z}/{x}/{y}.webp, terrarium WebP de 512 points, 45 à
  180 Ko pièce : s'arrêter au zoom 11 pour ménager les forfaits), noms en français (name:fr, sinon name:latin, sinon
  name), aucune planche d'icônes (les points utiles sont des pastilles de couleur).
- « Vélo hors ligne » : les couches du basemap Protomaps recolorées, plus la surcouche vélo ; tuiles, polices et
  icônes servies par l'appli depuis le téléphone (3.14), aucune adresse réseau.
- Pistes cyclables en vert ; itinéraires balisés en bande pâle et opaque glissée sous les routes (en surlignage
  translucide par-dessus, plusieurs itinéraires dans la même rue s'empilaient en un trait épais et sombre).
- Un aperçu rendu dans un navigateur sans écran (MapLibre GL JS), et un contrôle : spécification MapLibre, polices
  réellement disponibles, et ce qu'Android ne sait pas lire (MapLibre GL JS est plus permissif que MapLibre Native :
  un pointillé line-dasharray qui dépend de l'objet dessiné ne marche pas sur Android, ticket maplibre-native n° 744).

## 4.4 Les autres services et leurs adresses (relevées dans le code de la 0.10.47)

- CyclOSM : https://{a,b,c}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png, avec un User-Agent qui nomme
  l'appli ; mention avec un lien vers https://www.openstreetmap.org/copyright.
- IGN, images : https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&STYLE=normal&TILEMATRIXSET=PM
  &TILEMATRIX={z}&TILEROW={y}&TILECOL={x}, avec LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&FORMAT=image/png (Plan IGN)
  ou LAYER=ORTHOIMAGERY.ORTHOPHOTOS&FORMAT=image/jpeg (photos aériennes). Les cartes IGN TOP 25 (SCAN 25) sont
  interdites aux particuliers : jamais.
- IGN, adresses : https://data.geopf.fr/geocodage/search?q=…&limit=8&autocomplete=1&index=address,poi, plus lat et lon
  du centre de la carte pour proposer d'abord les lieux proches ; …/geocodage/reverse?lat=…&lon=… pour nommer un point
  posé.
- IGN, altitude : POST https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json, corps JSON
  {"lon": "…|…", "lat": "…|…", "resource": "ign_rge_alti_wld", "delimiter": "|", "indent": "false",
  "measures": "false", "zonly": "true"} ; réponse « elevations » ; 4 000 points par demande et 0,4 s entre deux ; une
  valeur sous -9 000 veut dire « pas de donnée ».
- Open-Meteo : https://api.open-meteo.com/v1/forecast?latitude=a,b,…&longitude=a,b,…&models=meteofrance_seamless
  &current=V&hourly=V&minutely_15=precipitation&forecast_hours=48&forecast_minutely_15=16&timeformat=unixtime
  &timezone=GMT, avec V = temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,
  wind_direction_10m,wind_gusts_10m,is_day ; plusieurs lieux en une seule demande.
- GitHub : https://api.github.com/repos/<ce dépôt>/releases?per_page=30 (mises à jour) ;
  https://github.com/<ce dépôt>/releases/download/cartes/catalogue.json et les fichiers qu'il liste.
- Mapbox : Maps SDK for Android 11.35.2, variante ndk27 (dépôt Maven https://api.mapbox.com/downloads/v2/releases/maven,
  lisible sans identifiant le 27/11/2026), sa brique publique de statistiques pour transmettre le choix de
  l'utilisateur (MapTelemetryImpl, module maps-telemetry-ndk27 ; TelemetryUtils est réservé à Mapbox) ; lien des
  mentions : https://www.mapbox.com/about/maps/.

## 4.5 La politique de confidentialité

docs/CONFIDENTIALITE.md, à écrire avec moi (Google Play demande son adresse). Ce que disait l'ancienne, à garder
exact : ce qui reste sur le téléphone (sorties, itinéraires, segments, réglages, cartes) ; la position (lue seulement
quand l'appli est affichée ou pendant une sortie démarrée, avec une notification permanente ; pas d'accès en
arrière-plan ; retirable à tout moment) ; ce qui sort et vers qui : fonds de carte (OpenFreeMap, Mapterhorn, IGN,
CyclOSM : la zone affichée ; rien avec la carte hors ligne), recherche d'adresse (IGN : le texte tapé et le centre
de la carte ; la position d'un point posé, pour retrouver son adresse), météo (Open-Meteo : position arrondie à un
kilomètre environ, et quelques points de l'itinéraire arrondis de même ; désactivable), altitude des sorties (IGN :
les positions de la trace, à la fin d'une sortie ; désactivable, le relief des cartes hors ligne sert alors), cartes
hors ligne et mises à jour (GitHub) ; Mapbox si on choisit ses cartes (adresse IP et zone regardée, clé de l'appli,
décompte avec un identifiant tiré au hasard, statistiques seulement si acceptées) ; ce que je partage moi-même ;
chaque autorisation et pourquoi ; conservation et suppression ; enfants ; santé ; modifications ; contact.

## 4.6 Google Play (préparer, rien dans la Play Console sans moi)

- Compte développeur à 25 $, une fois, à mon nom ; compte personnel : test fermé avec 12 testeurs pendant 14 jours
  d'affilée avant d'ouvrir à tous.
- Formulaires : sécurité des données ; position précise (déclaration obligatoire à partir du 27/01/2027 : suivi en
  direct et navigation) ; service de premier plan de type localisation (description, et une vidéo d'une trentaine de
  secondes : ouvrir VeloGo, « Démarrer », la notification, écran éteint puis rallumé, maintenir « Terminer » ; l'essai
  sur émulateur la filme).
- Grands écrans exigés à partir d'avril 2027 ; pages mémoire de 16 Ko ; pas de mise à jour hors du magasin ; pas de
  REQUEST_IGNORE_BATTERY_OPTIMIZATIONS dans la version play.
- Le verrou de veille pendant une sortie est compté par Android vitals (au-delà de deux heures par jour chez plus de
  5 % des utilisateurs) : gardé quand même (partie 5).
- Vérification des développeurs (relevé le 24/12/2026, sur developer.android.com/developer-verification) : à partir de
  janvier 2027, Google l'étend au monde entier, d'abord dans sept magasins, puis à toutes les installations, APK de
  GitHub compris, sans date précise. Le compte Play Console à 25 $ sert aussi pour les APK diffusés hors de Google Play.
  L'installation par adb reste libre.
- Même clé sur Google Play que dans les Releases : la Play Console reçoit une copie de la clé chiffrée par son outil
  PEPK, avec la clé publique qu'elle fournit. C'est moi qui lance cet envoi, jamais toi.
- Fiche du magasin (textes dans les limites de longueur, captures de vrais écrans de l'émulateur, image de
  présentation) : dans docs/play/.

## 4.7 Mon logo

Je te donnerai mes deux images : le mot « VeloGo » dont « oGo » dessine un vélo, un repère de carte et un trait rose,
sur fond blanc ; et le même sur un carré arrondi au décor de carte. Garde-les telles quelles dans le dépôt, et
écris un outil qui en tire tout le reste (ne retouche jamais ces fichiers à la main : change les images d'origine ou
l'outil, puis relance) : le logo détouré ; l'icône adaptative en deux couches (le décor de carte étendu à toute la
couche, débarrassé du logo qui y est peint, et le logo net en premier plan, tenu dans le rond de 66 dp que toutes les
formes d'icône laissent voir), sa couche monochrome, l'écran de démarrage (le logo sur fond clair, même en thème
sombre), l'icône de notification (le vélo du logo en silhouette blanche : Android n'en garde que l'opacité), les
images de la fiche Google Play. Un test vérifie que le logo tient dans la zone toujours visible.

## 4.8 Des données réelles pour les tests

- Un petit extrait réel des données BRouter autour de Corte (quelques dizaines de Ko : seulement les micro-caches
  d'une petite zone, tirés d'une dalle par l'outil de découpe), pour calculer de vrais itinéraires dans les tests :
  profils, étapes, évitement des grands axes, consignes, zone sans données, boucle, retour au départ, annulation ;
  tronçons mis bout à bout égaux à l'itinéraire entier.
- Quelques tuiles vectorielles réelles de Corte (zoom 15, réduites à leur couche roads) pour les noms de rue : gare →
  citadelle doit donner « Avenue du 9 Septembre » après le giratoire, « Route de Baliri », « Place d'Armes ».
- Une vraie tuile de relief, altitudes comparées à celles du service de l'IGN.
- Pour reproduire un itinéraire que je signale ailleurs : les carrés de la région, téléchargés depuis la Release
  « cartes », donnés au moteur dans un test temporaire.

# 5. Choix et pièges (garde-les, ou explique-moi pourquoi les changer)

Appli et carte
- Appli native en Kotlin et Jetpack Compose ; tous les calculs dans un module en Kotlin pur, testé sans Android.
- MapLibre Native en variante OpenGL ES : la variante Vulkan recevait encore des correctifs de plantage pour les GPU
  Adreno 6xx, ceux de l'A05s et du Mi 9 Lite.
- Dans MapLibre, les marges d'un cadrage restent attachées à la caméra : les remettre (et l'inclinaison) à chaque
  passage en suivi, une fois la transition finie. Jamais deux mises en suivi coup sur coup : l'annonce « mouvement
  annulé » de la première arrive après le début de la seconde, qui se croit finie, et la carte reste tournée.
- Carte dans sa propre surface (SurfaceView) : Compose ne peut ni la lire ni la flouter ; un habillage en plaques
  pleines ne redessine rien quand la carte glisse ; rien d'animé en continu pendant une sortie. L'habillage de la
  carte n'est plus dessiné quand un autre onglet la recouvre.
- Deux moteurs de carte (MapLibre et le kit de Mapbox), un seul à la fois, derrière une même interface : ce qu'il faut
  tracer et les réglages de la vue vont aux deux, qui les gardent ; ce qui commande la caméra ne va qu'à celui qui est
  affiché ; au changement de fond, la vue (marges comprises) et le suivi passent de l'un à l'autre. La carte attend
  les réglages avant d'être créée (sinon une carte MapLibre serait créée puis détruite à chaque lancement chez qui a
  choisi Mapbox). Le détail d'une sortie et l'affiche restent dessinés par MapLibre.
- Mapbox, refus d'un fond : le style refusé (401, 403, 429), tout de suite ; pour une même source, quatre refus
  d'affilée puis 2,5 s sans qu'aucune de ses tuiles n'arrive ; en filet de sécurité, au moins douze refus sur douze
  secondes ou plus. La preuve qu'une tuile est arrivée vient du résultat de chaque demande de tuile
  (subscribeResourceRequest), pas de subscribeSourceDataLoaded, qui a annoncé une tuile avant toute réponse du réseau
  alors que toutes allaient être refusées. Polices et icônes refusées : ignorées.
- Mapbox, manifeste : retirer l'exigence d'OpenGL ES 3 que déclare le kit (elle fermerait le Play Store aux appareils
  sans lui) et la vérifier à l'exécution. Le kit apporte play-services-location : l'appli ne s'en sert pas, mais ne
  l'exclus pas sans pouvoir l'essayer.
- APK des Releases aux bibliothèques natives compressées : avec Mapbox, 40 Mo au lieu de 19 ; l'AAB les garde telles
  quelles. zipalign ne contrôle plus les pages de 16 Ko d'une bibliothèque compressée : lire l'en-tête de chacune.
- Ce qui est posé sur la carte arrête les appuis : pour Compose, la carte est un élément placé sous tout l'habillage,
  et un élément sans réaction propre laisse passer les gestes jusqu'à elle.
- Une fenêtre plein écran (Dialog) est une fenêtre à part : y répéter le thème de la barre d'état, sinon ses icônes
  restent blanches sur fond clair.
- Pendant un fondu, Android dessine l'élément dans une image à sa taille : une ombre qui déborde disparaît puis revient.
- Portrait sur téléphone ; à partir d'Android 16 visé, Android ignore l'orientation imposée sur les écrans de 600 dp
  et plus : prévois toutes les orientations sur grand écran, et que l'activité gère elle-même les changements de taille.

Position, enregistrement, calculs
- Distance : somme des pas sur l'ellipsoïde WGS84, validée contre GeographicLib.
- « GPS ± » seulement tant que le GPS parle : après six secondes sans position, « Recherche GPS ».
- Verrou de veille gardé pendant la sortie : l'enlever sans essai sur un vrai téléphone risquerait des enregistrements
  coupés.
- Guidage vocal : focus audio AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK le temps de la phrase ; notification d'enregistrement
  et alerte pluie silencieuses.
- Temps des segments et meilleurs temps : temps réel écoulé, arrêts compris.
- Room avec schémas exportés et migrations testées : on ajoute une version, on ne modifie jamais un schéma publié.
- Sauvegarde en GPX dans un ZIP plutôt qu'une copie de la base : lisible par toutes les applis et par les versions
  futures.
- Téléchargements par le DownloadManager plutôt que WorkManager : reprise, attente du Wi-Fi et notification gérées
  par le système, sans service ni autorisation de plus.

Tests et fabrication
- Robolectric ne rend pas l'ombre d'élévation d'Android : ce qui doit se voir dans les captures doit être dessiné.
  Une animation sans fin (barre de progression indéterminée) bloque la capture. Une fenêtre AlertDialog qui contient
  un champ de saisie n'est jamais « au repos » sous Robolectric : ces fenêtres se vérifient sur l'émulateur.
- Le pilote SQLite embarqué n'a pas de bibliothèque native hors Android : sur l'ordinateur, les tests ouvrent la base
  avec le SQLite d'Android simulé par Robolectric.
- La source de positions se teste sur trois versions d'Android (8.0, 11 et 15 : les appels diffèrent de l'une à
  l'autre), le temps avançant à la main.
- Le jeton Mapbox n'est jamais dans les tests (BuildConfig vide ; un faux jeton ne doit pas ressembler à un vrai).
- Les textes et descriptions de l'interface sont le contrat avec le scénario d'émulateur : un bouton refait garde les
  deux.
- Émulateur de la CI, pannes qui ne viennent pas de l'appli : réseau absent (attendre un réseau validé, et s'il ne
  vient pas, recommencer une fois sur un émulateur neuf ; un échec de l'appli, lui, n'est jamais rejoué) ; écran
  d'accueil d'Android qui ne répond plus (masquer les fenêtres d'erreur d'Android, ramener l'appli devant, jamais une
  appli arrêtée : cela masquerait un plantage ; relire le journal des événements à la recherche d'un ANR de l'appli) ;
  élément « affiché » mais caché sous la barre d'onglets (faire défiler jusqu'à ce qu'il soit au-dessus) ; touches du
  clavier perdues pendant son démarrage (relire le champ) ; carte dessinée lentement (attendre le tracé, jusqu'à
  25 s) ; service d'adresses de l'IGN parfois muet (deux nouvelles tentatives au plus) ; météo refusée aux machines
  de la CI (quota d'Open-Meteo par adresse IP partagée) : un constat, jamais un échec.
- Une première fabrication peut échouer sur un dépôt de bibliothèques qui ne répond pas : trois tentatives pour le
  premier appel à Gradle, la dernière avec la cause exacte.

Écartés, à ne pas reproposer sans que je le demande
- Google Maps (mon choix du 27/11/2026 : leurs règles de guidage sont impossibles à tenir avec des itinéraires
  OpenStreetMap, rien hors ligne, compte de facturation obligatoire) ; l'API de Strava (ses conditions interdisent les
  applis concurrentes) ; les cartes IGN TOP 25 ; le Navigation SDK de Mapbox.
- Le mode « plein soleil » (les écrans où l'on roule, en noir sur blanc) : abandonné le 25/12/2026, après l'avoir vu en
  images, et pour toutes les versions. L'appli a deux thèmes, clair et sombre ; rien ne le remplace.
- Strava : reprendre ses gestes (le tracé au doigt vient de là), jamais son identité (nom, orange, icônes, noms de
  fonctions).

# 6. Méthode

- Les skills du projet sont dans .claude/skills/ ; docs/SKILLS.md dit d'où ils viennent et quand s'en servir.
- Au jalon 0, crée docs/PARITE.md à partir de la partie 3 : une case par fonction, cochée seulement avec sa preuve
  (test, capture, essai sur l'émulateur ou sur mon téléphone). La version 1.0 sort quand toutes sont cochées.
- Jalons proposés, à ajuster dans ton plan :
  0. Mise en route : ce qui manque sur l'ordinateur (dis-le avant de l'installer), mon téléphone vu par adb, l'essai du
     hook qui le protège (python3 .claude/hooks/test_protege_telephone.py), les autorisations à te donner dans
     /permissions, CLAUDE.md complété, docs/PARITE.md.
  1. Style : retenu en images le 24/12/2026 (docs/STYLE.md, docs/maquettes/). Il reste à dessiner, dans ce style, les
     écrans qui n'y sont pas ; je valide ; tu figes le thème et les composants, avec une page qui les montre tous.
  2. Socle : projet, clé de signature, fabrication GitHub sans publication (tests, lint, APK signé et AAB), version
     d'essai sur mon téléphone, et deux essais techniques sans écran : un itinéraire calculé à Corte, une carte hors
     ligne lue.
  3. Rouler : GPS, enregistrement, écran de données, notification, reprise après arrêt forcé.
  4. Carte : fonds en ligne, position, boussole, Mapbox.
  5. Cartes hors ligne : la fabrique (première Release « cartes »), le téléchargement dans l'appli, le fond hors
     ligne, le relief et l'altitude.
  6. Activités : accueil, détail, statistiques, records, segments, sauvegarde et import.
  7. Itinéraires : BRouter, tracé au doigt, recherche, boucle, itinéraires enregistrés, affiche, GPX.
  8. Guidage : bandeau, voix, vibration, hors itinéraire, noms de rue.
  9. Le reste : météo, réglages, confidentialité, sources et licences, mises à jour, version Google Play, scénario
     d'émulateur complet.
  10. Parité : docs/PARITE.md entièrement coché ; essai sur mon téléphone ; version 1.0, publiée quand j'écris
      « publie ».
  11. Communauté : compte facultatif, fil, sorties de groupe, classement (3.21).
  12. iPhone, premiers pas : « VeloGo essai » sur mon iPhone, avec le GPS, la carte et une sortie (partie 8).
  13. iPhone, parité : cartes hors ligne, itinéraires, guidage, puis la communauté.
  Ensuite, les nouveautés, un jalon chacune : je te dirai lesquelles.
- Fini veut dire : tests et lint au vert, avec la sortie des commandes ; captures de chaque écran touché (clair,
  sombre, tablette) ; scénario d'émulateur à jour ; version d'essai installée sur mon téléphone, avec
  la liste de ce que je dois essayer ; CLAUDE.md, docs/PARITE.md et docs/NOUVEAUTES.md à jour (et, s'il le faut, la
  politique de confidentialité, la fiche Google Play et les autorisations déclarées) ; envoyé, fabrication GitHub
  réussie.
- Un sujet par conversation ; le mode plan avant chaque gros morceau.

# 7. Où en est le projet

Le plan demandé au départ est fait : docs/PLAN.md, avec mes décisions du 24/12/2026. La suite commence au jalon 0.

# 8. L'iPhone, après la version 1.0 Android

Rien n'est développé pour l'iPhone avant la 1.0 Android. Quatre règles s'appliquent dès maintenant :

- Les modules noyau (calculs) et donnees (base et réglages) sont en Kotlin Multiplatform, sans rien d'Android ni de Java
  dedans. Une fabrication sur un Mac de GitHub vérifie à chaque envoi qu'ils compilent pour l'iPhone.
- Les versions « contenu » des écrans évitent les API d'Android quand c'est possible. Après la 1.0, je choisirai sur image
  entre les reprendre (Compose Multiplatform) et les refaire dans le style d'Apple.
- Le module itineraire n'a qu'une entrée, « calcule ce trajet ». BRouter est en Java, que l'iPhone n'exécute pas. Au
  jalon 7, compare sur les données de Corte les trajets de BRouter et ceux de Beerouter, sa réécriture en Kotlin
  (https://github.com/islamaskar/beerouter, licence MPL 2.0, version iPhone d'octobre 2026, projet jeune). Si l'écart est
  trop grand, il faudra convertir les 20 000 lignes de BRouter, avec la version Java pour juge.
- Mon ordinateur est sous Linux, qui ne peut pas produire une appli iPhone : elle se fabrique sur les Mac de GitHub,
  gratuits pour un dépôt public.

À savoir pour plus tard : Apple refuse un bouton « Autoriser la position » avant sa propre fenêtre de demande, il dira
« Continuer » ; une appli signée avec un compte Apple gratuit cesse de s'ouvrir au bout de 7 jours ; l'App Store coûte
99 $ par an.
