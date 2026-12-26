# Suivi : ce que VeloGo doit savoir faire

Une case par fonction, tirée de la partie 3 du [cahier des charges](CAHIER_DES_CHARGES.md) et rangée dans le même ordre, plus
trois exigences écrites dans ses parties 1 et 2. Pour un détail, c'est le cahier qui fait foi. À la fin, une case par écran
dessiné au jalon 1.

- Une case se coche seulement quand sa preuve est écrite au bout de la ligne : le nom d'un test, le fichier d'une capture, ou
  la date d'un essai sur l'émulateur ou sur le téléphone.
- « jalon » dit quand la fonction est attendue. Au jalon 10, ce sont surtout des règles valables pour tous les écrans : à
  respecter dès le premier, à cocher à la fin.
- La version 1.0 sort quand toutes les cases jusqu'à 3.20 sont cochées, sauf celle de la publication elle-même. La
  communauté (3.21) vient après.

## Parties 1 et 2 : le projet, le contexte

- [ ] **1.1** Un jeton secret de Mapbox (« sk. ») collé par erreur est refusé par la fabrication, et signalé · jalon 4 · preuve :
- [ ] **2.1** Batterie : la version github demande directement à Android de ne pas la mettre en veille ; la version play ouvre la fiche de l'appli, sans cette autorisation · jalon 3 · preuve :
- [x] **2.2** Pas de sauvegarde dans le cloud d'Android ; le transfert vers un autre appareil reste permis · jalon 2 · preuve : test `rien ne part dans le cloud d'Android` ; téléphone simulé (Android 15), le 25/12/2026 : sauvegarde dans le cloud refusée (« Backup is not allowed »), transfert vers un autre appareil accepté. Sous Android 11 et avant, le Mi 9 Lite compris, Android coupe les deux ensemble : là, changer de téléphone passera par la sauvegarde en ZIP (3.16.8)

## 3.1 Organisation

- [x] **3.1.1** Quatre onglets en bas jusqu'au jalon 11 : « Accueil », « Itinéraires », « Rouler » (une case pleine) et « Moi » · jalon 2 · preuve : tests `quatre onglets, dans l'ordre, et « Accueil » ouvert` et `sur un téléphone, les onglets sont en bas, et « Rouler » a la même taille que les autres` ; captures `docs/captures/clair/accueil.png` et `docs/captures/sombre/accueil.png` ; Mi 9 Lite, le 26/12/2026
- [ ] **3.1.2** Aucun onglet vide, aucun « bientôt » · jalon 7 · preuve :
- [ ] **3.1.3** « Rouler », avant le départ : la pastille du GPS en haut, « Démarrer » en bas · jalon 3 · preuve :
- [ ] **3.1.4** « Rouler », avant le départ : la carte · jalon 4 · preuve :
- [ ] **3.1.5** « Rouler », avant le départ : le vélo et l'itinéraire choisi, en bas · jalon 7 · preuve :
- [ ] **3.1.6** « Rouler », avant le départ : la météo, en haut · jalon 9 · preuve :
- [ ] **3.1.7** « Rouler », pendant la sortie : l'écran « En selle » ; une icône, en haut à droite, passe des chiffres à la carte et retour · jalon 4 · preuve :
- [ ] **3.1.8** « Itinéraires » : la carte et le panneau du tracé · jalon 7 · preuve :
- [ ] **3.1.9** Le marque-page de la barre de recherche ouvre « Mes itinéraires » · jalon 7 · preuve :
- [ ] **3.1.10** « Moi » : statistiques, records, segments · jalon 6 · preuve :
- [ ] **3.1.11** « Moi » : mes itinéraires · jalon 7 · preuve :
- [ ] **3.1.12** « Moi » : les réglages derrière la roue dentée, en haut à droite, dès le premier réglage · jalon 3 · preuve :
- [ ] **3.1.13** La carte reste en place sous les autres onglets : jamais recréée en changeant d'onglet · jalon 4 · preuve :
- [ ] **3.1.14** Le rendu de la carte est coupé quand elle est recouverte · jalon 4 · preuve :
- [ ] **3.1.15** À la fin d'une sortie, l'appli ouvre son détail ; le retour mène à « Accueil » · jalon 6 · preuve :
- [ ] **3.1.16** Grands écrans (600 dp et plus) : écran de données en paysage · jalon 3 · preuve :
- [ ] **3.1.17** Grands écrans : toutes orientations · jalon 10 · preuve :
- [ ] **3.1.18** Grands écrans : ce qui est pensé pour un téléphone garde une largeur bornée, au milieu · jalon 10 · preuve :
- [ ] **3.1.19** Rien n'est perdu en tournant ou en dépliant l'écran · jalon 10 · preuve :

## 3.2 Enregistrer une sortie

- [ ] **3.2.1** Boutons larges, utilisables avec des gants : « Démarrer », puis « Pause » / « Reprendre » et « Terminer » · jalon 3 · preuve :
- [ ] **3.2.2** « Terminer » se maintient appuyé ; un appui bref affiche « Maintiens « Terminer » appuyé pour arrêter la sortie. » · jalon 3 · preuve :
- [ ] **3.2.3** Service de premier plan (type location) : la sortie s'enregistre écran éteint · jalon 3 · preuve :
- [ ] **3.2.4** Notification silencieuse, avec la distance et la durée : « Enregistrement en cours », « Sortie en pause » ou « À l'arrêt — reprise automatique » · jalon 3 · preuve :
- [ ] **3.2.5** Bouton Pause / Reprendre dans la notification, utilisable écran verrouillé · jalon 3 · preuve :
- [ ] **3.2.6** Verrou de veille pendant la sortie · jalon 3 · preuve :
- [ ] **3.2.7** Nom donné d'office selon l'heure du départ : « Sortie du matin » (5 h à 10 h), « Sortie de midi » (11 h à 13 h), « Sortie de l'après-midi » (14 h à 17 h), « Sortie du soir » (18 h à 21 h), « Sortie de nuit » · jalon 3 · preuve :
- [ ] **3.2.8** Pause automatique : à l'arrêt sous 3,6 km/h pendant 4 s, reprise au-dessus de 6 km/h ; un réglage, actif par défaut · jalon 3 · preuve :
- [ ] **3.2.9** Même sans pause automatique, la distance ne s'accumule pas à l'arrêt · jalon 3 · preuve :
- [ ] **3.2.10** Points enregistrés : GPS seul, une fois par seconde · jalon 3 · preuve :
- [ ] **3.2.11** Points ignorés s'ils sont moins précis que 35 m ou à plus de 120 km/h · jalon 3 · preuve :
- [ ] **3.2.12** Positions vieilles de plus de 5 s écartées · jalon 3 · preuve :
- [ ] **3.2.13** Heure donnée par Android gardée si elle est plausible (de 10 s avant la réception à 1 s après), sinon l'heure de réception · jalon 3 · preuve :
- [ ] **3.2.14** Sauvegarde toutes les 8 s ou tous les 10 points · jalon 3 · preuve :
- [ ] **3.2.15** Une sortie coupée (appli tuée, téléphone redémarré) reprend toute seule au redémarrage du service · jalon 3 · preuve :
- [ ] **3.2.16** À l'ouverture de l'appli, « Sortie interrompue » propose « Reprendre » ou « Terminer » · jalon 3 · preuve :
- [ ] **3.2.17** Moins de 5 points ou de 50 m : « Sortie trop courte : elle n'a pas été enregistrée. » · jalon 3 · preuve :
- [ ] **3.2.18** Avant toute demande de position, une explication : à quoi elle sert, ce qui sort du téléphone · jalon 3 · preuve :
- [ ] **3.2.19** Cette explication mène à la politique de confidentialité · jalon 9 · preuve :
- [ ] **3.2.20** Autorisation refusée : « Position nécessaire », avec le chemin vers les réglages · jalon 3 · preuve :
- [ ] **3.2.21** Localisation coupée : « Localisation désactivée », « Activer » · jalon 3 · preuve :
- [ ] **3.2.22** GPS coupé par un mode économe : « GPS coupé », « Démarrer quand même » ; une détection fausse ne bloque jamais · jalon 3 · preuve :
- [ ] **3.2.23** Appareil sans GPS : c'est dit avant de démarrer · jalon 3 · preuve :
- [ ] **3.2.24** Économie de batterie : « Enregistrer écran éteint » · jalon 3 · preuve :
- [ ] **3.2.25** Autorisation des notifications demandée avant de démarrer (Android 13 et plus) · jalon 3 · preuve :
- [ ] **3.2.26** Terminer la sortie arrête aussi le guidage · jalon 8 · preuve :
- [ ] **3.2.27** Arrêter le guidage laisse l'enregistrement continuer · jalon 8 · preuve :

## 3.3 Écran « En selle » (le guidon)

- [ ] **3.3.1** La vitesse en très grand ; « EN PAUSE » ou « À L'ARRÊT » à la place de l'unité · jalon 3 · preuve :
- [ ] **3.3.2** Huit tuiles : distance, durée en mouvement, vitesse moyenne, vitesse max, pente, dénivelé positif, altitude, heure · jalon 3 · preuve :
- [ ] **3.3.3** La pente se colore au-delà de ±4 % · jalon 3 · preuve :
- [ ] **3.3.4** En paysage : la vitesse à gauche, les tuiles à droite · jalon 3 · preuve :
- [ ] **3.3.5** La météo du moment, sous les données · jalon 9 · preuve :
- [ ] **3.3.6** Sur la carte pendant une sortie : un rappel compact (vitesse, distance, durée) · jalon 4 · preuve :
- [ ] **3.3.7** Écran toujours allumé pendant la sortie ; un réglage, activé par défaut · jalon 3 · preuve :
- [ ] **3.3.8** Luminosité au maximum pendant la sortie ; un réglage, éteint par défaut · jalon 3 · preuve :

## 3.4 Position et GPS

- [ ] **3.4.1** Le LocationManager d'Android seul, sans bibliothèque Google, avec le même appel sur toutes les versions · jalon 3 · preuve :
- [ ] **3.4.2** Couper la localisation ne plante pas, même avant Android 11 (écouteurs LocationListenerCompat) · jalon 3 · preuve :
- [ ] **3.4.3** Position approchée en attendant les satellites (« fused » dès Android 12, sinon « network ») : pour la carte seulement, jamais enregistrée · jalon 4 · preuve :
- [ ] **3.4.4** Au début, le GPS a quatre secondes d'avance sur la position approchée · jalon 4 · preuve :
- [ ] **3.4.5** GPS muet après avoir répondu : relais au bout de 30 s, seulement à 200 m près ou mieux · jalon 4 · preuve :
- [ ] **3.4.6** Position grossière seulement si le GPS n'a jamais répondu ou se tait depuis 5 min · jalon 4 · preuve :
- [ ] **3.4.7** Le fournisseur d'appoint n'est écouté que pendant que le GPS se tait · jalon 4 · preuve :
- [ ] **3.4.8** Un itinéraire « depuis ma position » se contente d'une position approchée à 200 m près · jalon 7 · preuve :
- [ ] **3.4.9** Aide au GPS après 20 s de recherche, au plus toutes les 10 min (force_time_injection, force_psds_injection, force_xtra_injection) · jalon 3 · preuve :
- [ ] **3.4.10** « Réinitialiser le GPS » (delete_aiding_data) proposé après 90 s · jalon 3 · preuve :
- [ ] **3.4.11** Altitude ramenée au niveau de la mer : 449,4 m à Corte pour 500 m « GPS » · jalon 3 · preuve :
- [ ] **3.4.12** Sens de la marche sans boussole : cap du GPS en roulant, sinon déduit du déplacement ; à l'arrêt, le dernier connu · jalon 4 · preuve :
- [ ] **3.4.13** Au départ d'un guidage, tant qu'on n'a pas roulé : la direction de l'itinéraire · jalon 8 · preuve :
- [ ] **3.4.14** Pastille « GPS ±8 m » : verte, orange au-delà de 15 m, rouge au-delà de 35 m (plus rien ne s'enregistre) · jalon 3 · preuve :
- [ ] **3.4.15** Pastille « Recherche GPS » après 6 s sans position, en rouge · jalon 3 · preuve :
- [ ] **3.4.16** La même en orange si une position approchée est affichée · jalon 4 · preuve :
- [ ] **3.4.17** Pastilles « Approximatif » (seule la position approximative est permise), « GPS coupé » et « Pas de GPS » · jalon 3 · preuve :
- [ ] **3.4.18** Feuille « Signal GPS », ouverte par un appui sur la pastille : ce qui se passe, en clair ; satellites captés et utilisés ; durée de la recherche · jalon 3 · preuve :
- [ ] **3.4.19** Feuille « Signal GPS » : « Relancer le GPS », « Réinitialiser le GPS », « Ouvrir les réglages de localisation » · jalon 3 · preuve :
- [ ] **3.4.20** Feuille « Signal GPS » : « Autoriser la position exacte » si seule la position approximative est permise · jalon 3 · preuve :

## 3.5 Carte

- [ ] **3.5.1** Fond « Plan », par défaut : style dessiné pour l'appli, clair ou sombre, relief ombré, pistes cyclables en vert · jalon 4 · preuve :
- [ ] **3.5.2** Fond « Mapbox » (outdoors-v12, et dark-v11 en thème sombre) : seulement avec le jeton, OpenGL ES 3 et l'accord de l'utilisateur · jalon 4 · preuve :
- [ ] **3.5.3** Fond « Mapbox Satellite » : seulement si la variable MAPBOX_SATELLITE du dépôt vaut « oui », sinon absent de la liste · jalon 4 · preuve :
- [ ] **3.5.4** Fond « CyclOSM » · jalon 4 · preuve :
- [ ] **3.5.5** Fond « Plan IGN » · jalon 4 · preuve :
- [ ] **3.5.6** Fond « Photos aériennes » (IGN) · jalon 4 · preuve :
- [ ] **3.5.7** Images de CyclOSM et de l'IGN assombries en thème sombre · jalon 4 · preuve :
- [ ] **3.5.8** Fond « Vélo hors ligne », sans réseau : choisissable une fois une région téléchargée · jalon 5 · preuve :
- [ ] **3.5.9** La feuille « Fond de carte » mène aussi aux cartes hors ligne · jalon 5 · preuve :
- [ ] **3.5.10** Mention des sources de chaque fond, toujours visible ; un appui ouvre la page de leurs droits · jalon 4 · preuve :
- [ ] **3.5.11** Position : un point tant que le sens de la marche est inconnu, puis une flèche, aux couleurs fixes et au contour blanc · jalon 4 · preuve :
- [ ] **3.5.12** Cercle de précision autour de la position · jalon 4 · preuve :
- [ ] **3.5.13** Position floue (plus de 150 m) : cadre plus large, puis la carte se resserre à la première position fine · jalon 4 · preuve :
- [ ] **3.5.14** Bouton « Changer de fond de carte » · jalon 4 · preuve :
- [ ] **3.5.15** Bouton « Recentrer sur ma position » · jalon 4 · preuve :
- [ ] **3.5.16** Bouton « Nord en haut » / « Carte orientée dans le sens de la marche », choix retenu · jalon 4 · preuve :
- [ ] **3.5.17** Bouton « Itinéraire » · jalon 7 · preuve :
- [ ] **3.5.18** Bouton « Voir tout l'itinéraire », quand un itinéraire est affiché · jalon 7 · preuve :
- [ ] **3.5.19** Boussole dessinée par l'appli, pointe nord en rouge ; celles des moteurs de carte sont coupées · jalon 4 · preuve :
- [ ] **3.5.20** Boussole visible dès que la carte est tournée de plus de 1,5°, et tant qu'elle tourne avec la marche · jalon 4 · preuve :
- [ ] **3.5.21** Un appui sur la boussole remet le nord en haut, et l'orientation sur « Nord en haut » · jalon 4 · preuve :
- [ ] **3.5.22** En guidage, la boussole montre seulement : un appui ne change rien · jalon 8 · preuve :
- [ ] **3.5.23** Boussole rangée sous la pastille météo, sans jamais la chevaucher · jalon 9 · preuve :
- [ ] **3.5.24** Trace de la sortie en rose, fluide après des heures (morceaux figés et une « queue » de 300 points) · jalon 4 · preuve :
- [ ] **3.5.25** Appui long, panneau d'itinéraire fermé : « Tracer un itinéraire jusqu'ici, depuis ta position ? », « Aller ici » · jalon 7 · preuve :
- [ ] **3.5.26** Sans autorisation de position : l'encart « Où es-tu ? », avec l'explication et « Autoriser la position » · jalon 4 · preuve :
- [ ] **3.5.27** « Confidentialité », dans cet encart, ouvre la politique · jalon 9 · preuve :
- [ ] **3.5.28** Trace de la sortie glissée sous les noms du fond · jalon 4 · preuve :
- [ ] **3.5.29** Itinéraires glissés sous les noms du fond, repères et étapes par-dessus · jalon 7 · preuve :
- [ ] **3.5.30** Flèche de manœuvre par-dessus les noms du fond · jalon 8 · preuve :
- [ ] **3.5.31** Toucher un panneau, le vide entre deux boutons ou un bouton grisé ne pose jamais un point d'itinéraire dessous · jalon 7 · preuve :
- [ ] **3.5.32** Cartes Mapbox seulement dans le kit de Mapbox, jamais dans MapLibre ; kit de moins de douze mois · jalon 4 · preuve :
- [ ] **3.5.33** Cartes hors ligne sans rien de Mapbox · jalon 5 · preuve :
- [ ] **3.5.34** Mapbox n'est jamais le fond par défaut sans que je le demande · jalon 4 · preuve :
- [ ] **3.5.35** Le Navigation SDK de Mapbox est absent de l'appli · jalon 4 · preuve :
- [ ] **3.5.36** Le kit de Mapbox démarre seulement quand un de ses fonds va s'afficher, jamais au lancement de l'appli · jalon 4 · preuve :
- [ ] **3.5.37** Avant la première carte Mapbox, une fenêtre dit ce que Mapbox reçoit, avec l'interrupteur « Envoyer mes statistiques à Mapbox », éteint au départ · jalon 4 · preuve :
- [ ] **3.5.38** Ce choix est donné au kit avant toute carte ; l'accord n'est retenu qu'une fois le choix relu dans le kit · jalon 4 · preuve :
- [ ] **3.5.39** Ce choix se change ensuite par le bouton ⓘ de Mapbox · jalon 4 · preuve :
- [ ] **3.5.40** Statistiques refusées : le kit n'envoie que son décompte, avec un identifiant tiré au hasard · jalon 4 · preuve :
- [ ] **3.5.41** Logo, bouton ⓘ, « © Mapbox », « © OpenStreetMap » et « Improve this map » toujours visibles, à la place de la mention des autres fonds · jalon 4 · preuve :
- [ ] **3.5.42** La position est donnée au kit de Mapbox par l'appli : il n'écoute pas le GPS · jalon 4 · preuve :
- [ ] **3.5.43** Mapbox : carte à plat · jalon 4 · preuve :
- [ ] **3.5.44** Mapbox : noms en français · jalon 4 · preuve :
- [ ] **3.5.45** Mapbox : tracés sous le dernier bloc de noms · jalon 4 · preuve :
- [ ] **3.5.46** Mapbox : zoomer au doigt garde le suivi, faire glisser la carte l'arrête · jalon 4 · preuve :
- [ ] **3.5.47** Un « fusible » repasse au plan après deux affichages Mapbox interrompus d'affilée · jalon 4 · preuve :
- [ ] **3.5.48** Mapbox refuse d'envoyer un fond (401, 403, 429) : retour au plan avec un message, et le réglage revient au plan · jalon 4 · preuve :
- [ ] **3.5.49** Jamais d'adresse de tuile dans le journal : seulement le nom du jeu de tuiles · jalon 4 · preuve :
- [ ] **3.5.50** Question posée à Mapbox sur son § 1.2.2 (« related to vehicle usage ») : la réponse, ou la décision prise sans elle, est notée · jalon 4 · preuve :

## 3.6 Créer un itinéraire au doigt

- [ ] **3.6.1** Panneau posé sur la barre d'onglets ; en titre, la loupe « Chercher un lieu », le menu ⋮ et fermer · jalon 7 · preuve :
- [ ] **3.6.2** Sous le titre : la consigne (« Touche la carte pour placer le départ. »), puis les chiffres du tracé · jalon 7 · preuve :
- [ ] **3.6.3** Pastille du vélo : « Vélo de route », « VTC · Gravel », « VTT » · jalon 7 · preuve :
- [ ] **3.6.4** Pastille de la préférence, retenue : « Le plus sûr » (par défaut), « Le plus rapide », « Peu de dénivelé » · jalon 7 · preuve :
- [ ] **3.6.5** Pastille « Boucle » · jalon 7 · preuve :
- [ ] **3.6.6** Deux boutons : « Enregistrer » et « Démarrer le guidage » · jalon 8 · preuve :
- [ ] **3.6.7** Un appui sur la carte pose un point ; le premier est le départ · jalon 7 · preuve :
- [ ] **3.6.8** Chaque point est relié au précédent par un tronçon calculé sur le téléphone par BRouter, en ligne droite en attendant ; les chiffres s'additionnent · jalon 7 · preuve :
- [ ] **3.6.9** Tronçons gardés en mémoire (240 au plus) : déplacer un point ne refait que les deux qui changent · jalon 7 · preuve :
- [ ] **3.6.10** Tracé resté tel quel 350 ms : l'itinéraire entier est calculé (consignes, profil), et alors seulement « Enregistrer » s'allume · jalon 7 · preuve :
- [ ] **3.6.11** « Démarrer le guidage » s'allume au même moment, noms de rue compris · jalon 8 · preuve :
- [ ] **3.6.12** Tout changement annule le calcul en cours, et le moteur s'arrête vraiment · jalon 7 · preuve :
- [ ] **3.6.13** Mis bout à bout, les tronçons annoncent la même distance que l'itinéraire entier · jalon 7 · preuve :
- [ ] **3.6.14** Un point posé s'appelle « Point sur la carte », puis prend le nom de l'adresse la plus proche si le réseau répond · jalon 7 · preuve :
- [ ] **3.6.15** Toucher un point le nomme (« Départ · <adresse> », « Étape 2 · … », « Arrivée · … », ou « Départ » seul sans adresse) · jalon 7 · preuve :
- [ ] **3.6.16** Toucher un point propose « Déplacer » / « Supprimer » · jalon 7 · preuve :
- [ ] **3.6.17** Toucher le tracé : « Touche l'endroit par où passer. », et une étape s'insère là · jalon 7 · preuve :
- [ ] **3.6.18** Un appui long ajoute toujours un point au bout, même sur le tracé · jalon 7 · preuve :
- [ ] **3.6.19** 60 points au plus, annoncé à l'écran · jalon 7 · preuve :
- [ ] **3.6.20** « Annuler le dernier geste » et « Rétablir » : deux boutons posés sur la carte · jalon 7 · preuve :
- [ ] **3.6.21** Menu ⋮ : « Partir de ma position » · jalon 7 · preuve :
- [ ] **3.6.22** Menu ⋮ : « Inverser le sens » · jalon 7 · preuve :
- [ ] **3.6.23** Menu ⋮ : « Tout effacer », qui s'annule · jalon 7 · preuve :
- [ ] **3.6.24** Menu ⋮ : « Partager l'itinéraire » · jalon 7 · preuve :
- [ ] **3.6.25** Menu ⋮ : « Mes itinéraires » · jalon 7 · preuve :
- [ ] **3.6.26** Menu ⋮ : « Importer un fichier GPX » · jalon 7 · preuve :
- [ ] **3.6.27** Menu ⋮ : guidage vocal, oui ou non · jalon 8 · preuve :
- [ ] **3.6.28** Boucle (deux points au moins) : après le dernier point, l'itinéraire revient au départ · jalon 7 · preuve :
- [ ] **3.6.29** Boucle : points numérotés sur la carte dans l'ordre où l'itinéraire y passe, par des images de 1 à 59 dessinées par l'appli · jalon 7 · preuve :
- [ ] **3.6.30** Chiffres : distance, durée, dénivelé positif · jalon 7 · preuve :
- [ ] **3.6.31** Durée calculée avec la puissance de l'« Allure » : Tranquille 100 W, Normale 140 W, Sportive 190 W · jalon 7 · preuve :
- [ ] **3.6.32** « Détails » (ou la poignée) déplie le profil d'altitude · jalon 7 · preuve :
- [ ] **3.6.33** « Détails » : nature des voies (« Pistes cyclables », « Petites routes », « Routes », « Grands axes », « Chemins »), dont non revêtu · jalon 7 · preuve :
- [ ] **3.6.34** « Détails » : météo du trajet · jalon 9 · preuve :
- [ ] **3.6.35** Retour au départ signalé (éloigné de plus de 500 m, repassé à moins de 200 m, encore au moins 1 km) : « Repasse par le départ après 29 km, puis continue 11 km. » · jalon 7 · preuve :
- [ ] **3.6.36** « Arrêter au départ » : un tracé devient une boucle · jalon 7 · preuve :
- [ ] **3.6.37** « Arrêter au départ » sur un trajet enregistré : il est coupé (durée au prorata de la distance, dénivelé au prorata du profil gardé) et remplace l'ancien après confirmation · jalon 7 · preuve :
- [ ] **3.6.38** Retour au départ : jamais signalé pour une boucle, même en « huit » ; s'il y a plusieurs passages, le dernier compte · jalon 7 · preuve :
- [ ] **3.6.39** Loupe : adresses et lieux de l'IGN, France seulement, les plus proches du centre de la carte d'abord · jalon 7 · preuve :
- [ ] **3.6.40** Loupe : nouvel essai automatique, puis « Réessayer » · jalon 7 · preuve :
- [ ] **3.6.41** Loupe : le lieu touché s'ajoute au bout du tracé en cours ; sur une carte vierge, l'itinéraire part de ma position · jalon 7 · preuve :
- [ ] **3.6.42** Un tracé posé au doigt ne fait pas bouger la carte ; elle ne se cadre que sur un trajet rouvert ou un lieu cherché · jalon 7 · preuve :
- [ ] **3.6.43** Fermer le panneau garde le tracé et son historique jusqu'à la fermeture de l'appli · jalon 7 · preuve :
- [ ] **3.6.44** « Aller ici » repart d'une carte vierge ; l'ancien tracé revient en annulant · jalon 7 · preuve :
- [ ] **3.6.45** Un fichier GPX importé se suit à la ligne, sans consignes de virage · jalon 8 · preuve :
- [ ] **3.6.46** Sans la carte hors ligne de la zone : « Il manque la carte hors ligne de cette zone. », avec le chemin vers les cartes hors ligne · jalon 7 · preuve :

## 3.7 Guidage

- [ ] **3.7.1** « Démarrer le guidage » propose aussi d'enregistrer : « Enregistrer aussi la sortie ? » · jalon 8 · preuve :
- [ ] **3.7.2** Sans enregistrement, le guidage s'arrête dès que l'appli n'est plus affichée · jalon 8 · preuve :
- [ ] **3.7.3** Vue de guidage : carte dans le sens de la marche, inclinée à 50°, rapprochée, position vers le bas de l'écran · jalon 8 · preuve :
- [ ] **3.7.4** Un gros « Recentrer » dès qu'on a déplacé la carte · jalon 8 · preuve :
- [ ] **3.7.5** Bandeau, sous la barre du haut : flèche et distance de la prochaine manœuvre, arrondie à 10 m sous 95 m, à 50 m sous 950 m, puis en kilomètres · jalon 8 · preuve :
- [ ] **3.7.6** Bandeau : nom de la rue (« À gauche · Rue de la Gare » ; au giratoire, « 2e sortie · … ») · jalon 8 · preuve :
- [ ] **3.7.7** Bandeau : deux manœuvres enchaînées (« …, puis … ») · jalon 8 · preuve :
- [ ] **3.7.8** Bandeau : distance et temps restants, puis l'arrivée · jalon 8 · preuve :
- [ ] **3.7.9** Bandeau hors itinéraire : « Hors itinéraire », « Rejoins le tracé (à 60 m) », « Nouvel itinéraire si tu continues », « Calcul d'un nouvel itinéraire… » · jalon 8 · preuve :
- [ ] **3.7.10** La croix du bandeau arrête le guidage, pas l'enregistrement · jalon 8 · preuve :
- [ ] **3.7.11** Voix désactivée par défaut, avec la synthèse vocale d'Android · jalon 8 · preuve :
- [ ] **3.7.12** La musique baisse le temps de la phrase, sans s'arrêter · jalon 8 · preuve :
- [ ] **3.7.13** Voix : « Dans 150 mètres, tourne à gauche, rue de la Gare » ; « D 81 » se dit « départementale 81 » · jalon 8 · preuve :
- [ ] **3.7.14** Voix : « Tu t'écartes de l'itinéraire. », « Nouvel itinéraire. », « Tu es à destination. » · jalon 8 · preuve :
- [ ] **3.7.15** Vibration à chaque consigne et en sortant de l'itinéraire ; un réglage, activé par défaut · jalon 8 · preuve :
- [ ] **3.7.16** Hors itinéraire à 40 m, puis recalcul vers l'arrivée · jalon 8 · preuve :
- [ ] **3.7.17** Un trajet enregistré ou un GPX importé n'est jamais recalculé : l'appli prévient seulement · jalon 8 · preuve :
- [ ] **3.7.18** Position posée sur le tracé à moins de 25 m (ou d'une fois et demie la précision du GPS, sans dépasser 40 m), dans la direction du tracé · jalon 8 · preuve :
- [ ] **3.7.19** Sur un aller-retour, la flèche regarde du bon côté · jalon 8 · preuve :
- [ ] **3.7.20** Au-delà, la vraie position s'affiche ; rien n'est changé à ce qui est enregistré · jalon 8 · preuve :
- [ ] **3.7.21** Partie parcourue grisée, nette même sur un long itinéraire (un second trait, par morceaux de 250 segments) · jalon 8 · preuve :
- [ ] **3.7.22** Flèche de la prochaine manœuvre dessinée sur la carte · jalon 8 · preuve :
- [ ] **3.7.23** Noms de rue lus dans la carte hors ligne : sondes tous les 13 m sur les 90 m qui suivent la manœuvre (150 m après un giratoire) · jalon 8 · preuve :
- [ ] **3.7.24** Nom retenu : voie nommée la plus proche, à moins de 14 m, dans la direction du tracé à 35° près, qui rallie au moins un tiers des sondes ; sinon, pas de nom · jalon 8 · preuve :
- [ ] **3.7.25** Quais de gare, escaliers, voies ferrées et bacs écartés ; deux consignes enchaînées restent sans nom · jalon 8 · preuve :
- [ ] **3.7.26** Un guidage arrêté ne revient pas : les mises à jour de son état ne valent que pour l'itinéraire suivi · jalon 8 · preuve :

## 3.8 Mes itinéraires

- [ ] **3.8.1** Itinéraires enregistrés, les plus récents d'abord : vignette du tracé, distance, durée, dénivelé, vélo, date · jalon 7 · preuve :
- [ ] **3.8.2** Vignette allégée à 90 points et préparée en tâche de fond : la liste ne charge pas les tracés · jalon 7 · preuve :
- [ ] **3.8.3** Liste vide : « Aucun itinéraire enregistré », « Créer un itinéraire » · jalon 7 · preuve :
- [ ] **3.8.4** Un appui rouvre le trajet sur la carte · jalon 7 · preuve :
- [ ] **3.8.5** Rouvrir un trajet pendant un guidage : une confirmation dit qu'il s'arrêtera ; une sortie en cours continue · jalon 8 · preuve :
- [ ] **3.8.6** Menu de chaque ligne : « Partager », « Renommer », « Supprimer » (confirmation) · jalon 7 · preuve :
- [ ] **3.8.7** Fermer un trajet rouvert ou un GPX importé le range : « Itinéraire » rouvre ensuite le tracé au doigt laissé de côté, ou une carte vierge · jalon 7 · preuve :
- [ ] **3.8.8** Relu, un trajet garde sa longueur exacte (six décimales, au dixième de mètre) et ses consignes · jalon 7 · preuve :
- [ ] **3.8.9** Relu, un trajet garde ses noms de rue · jalon 8 · preuve :
- [ ] **3.8.10** Un trajet illisible le dit et peut être supprimé · jalon 7 · preuve :

## 3.9 Partager un itinéraire

- [ ] **3.9.1** Affiche de 1080 × 1350 dessinée par l'appli : tracé, profil d'altitude, distance, dénivelé, durée estimée, logo, « Itinéraire préparé avec VeloGo » · jalon 7 · preuve :
- [ ] **3.9.2** Fond de carte de l'affiche photographié hors écran, carte hors ligne comprise ; s'il n'arrive pas en 12 s, le tracé seul · jalon 7 · preuve :
- [ ] **3.9.3** Titre et deuxième ligne modifiables (« Dimanche 9 h, devant la mairie ») · jalon 7 · preuve :
- [ ] **3.9.4** Affiche envoyée en JPEG, avec une légende, par le partage d'Android · jalon 7 · preuve :
- [ ] **3.9.5** Ou « Envoyer plutôt le fichier GPX » · jalon 7 · preuve :
- [ ] **3.9.6** Partage possible depuis le panneau d'itinéraire et depuis « Mes itinéraires » · jalon 7 · preuve :
- [ ] **3.9.7** Fichiers partagés gardés un jour, pour l'appli qui les reçoit · jalon 7 · preuve :

## 3.10 Accueil et détail d'une sortie

- [ ] **3.10.1** « Accueil » : la semaine en cours (distance, nombre de sorties, durée, dénivelé) · jalon 6 · preuve :
- [ ] **3.10.2** « Accueil » : mes sorties en grandes cartes, les plus récentes d'abord · jalon 6 · preuve :
- [ ] **3.10.3** Depuis « Moi » : la liste des sorties par mois (vignette, date, heure, distance, dénivelé), « Statistiques » et « Segments » · jalon 6 · preuve :
- [ ] **3.10.4** Détail : la carte de la trace · jalon 6 · preuve :
- [ ] **3.10.5** Détail : date, heures de départ et d'arrivée, distance, durée en mouvement, temps total · jalon 6 · preuve :
- [ ] **3.10.6** Détail : vitesses moyenne et max, dénivelés positif et négatif, altitudes min et max · jalon 6 · preuve :
- [ ] **3.10.7** Détail : l'origine de l'altitude (« recalée sur le relief IGN », « issue du relief hors ligne », « mesurée au GPS seul : dénivelé approximatif ») · jalon 6 · preuve :
- [ ] **3.10.8** Graphiques d'altitude et de vitesse : le doigt glissé lit les valeurs et montre le point sur la carte · jalon 6 · preuve :
- [ ] **3.10.9** « Records et segments » : « Ton meilleur temps sur 10 km » quand cette sortie détient le record d'une distance, s'il y avait quelque chose à battre · jalon 6 · preuve :
- [ ] **3.10.10** « Records et segments » : chaque segment parcouru avec son rang (« 2e temps sur 7 passages », « Premier passage ») · jalon 6 · preuve :
- [ ] **3.10.11** Actions : partager la trace GPX, « Enregistrer le GPX… » · jalon 6 · preuve :
- [ ] **3.10.12** Actions : renommer, supprimer (confirmation) · jalon 6 · preuve :
- [ ] **3.10.13** Action « Créer un segment… » · jalon 6 · preuve :

## 3.11 Statistiques et records

- [ ] **3.11.1** Semaine, mois, année, depuis le début : la distance par période, en barres · jalon 6 · preuve :
- [ ] **3.11.2** Pour chaque période : sorties, distance, durée, dénivelé, vitesse moyenne, plus longue sortie · jalon 6 · preuve :
- [ ] **3.11.3** Comparaison avec la période précédente (« 12 km de plus que la semaine précédente ») · jalon 6 · preuve :
- [ ] **3.11.4** Records : plus longue sortie, plus gros dénivelé, plus longtemps en selle, meilleure moyenne (sorties de 10 km et plus), vitesse la plus haute, point le plus haut · jalon 6 · preuve :
- [ ] **3.11.5** Chaque record a son « Voir la sortie » · jalon 6 · preuve :
- [ ] **3.11.6** Meilleurs temps sur 5, 10, 20, 30, 50, 80 et 100 km, cherchés dans chaque sortie par fenêtre glissante, avec la vitesse et la date · jalon 6 · preuve :
- [ ] **3.11.7** Meilleurs temps en temps réel écoulé, arrêts compris · jalon 6 · preuve :
- [ ] **3.11.8** Calcul fait une fois par sortie terminée, en tâche de fond, et rangé en base · jalon 6 · preuve :
- [ ] **3.11.9** Changer la version du calcul fait tout recalculer au lancement suivant · jalon 6 · preuve :

## 3.12 Segments

- [ ] **3.12.1** « Créer un segment… » : début et fin choisis au doigt sur le profil d'altitude, boutons pour ajuster, 200 m au moins · jalon 6 · preuve :
- [ ] **3.12.2** Nom proposé d'après la pente (« Côte de 3,5 km », « Descente de 850 m » ou « Segment de 1,8 km »), modifiable · jalon 6 · preuve :
- [ ] **3.12.3** Les chiffres annoncés pendant le choix sont ceux du segment créé · jalon 6 · preuve :
- [ ] **3.12.4** Segment cherché aussitôt dans toutes les sorties dont l'emprise le contient, puis dans chaque nouvelle sortie · jalon 6 · preuve :
- [ ] **3.12.5** Segment reconnu à 30 m près, dans le sens du tracé, en entier, avec au plus 80 m hors du tracé · jalon 6 · preuve :
- [ ] **3.12.6** Pas de saut d'un lacet à l'autre : la recherche avance dans une fenêtre juste devant la position · jalon 6 · preuve :
- [ ] **3.12.7** Heures d'entrée et de sortie interpolées ; temps réel écoulé · jalon 6 · preuve :
- [ ] **3.12.8** « Mes segments » : nom, distance, dénivelé et pente moyenne, record, nombre de passages · jalon 6 · preuve :
- [ ] **3.12.9** Détail d'un segment : carte, profil, record, dernier passage · jalon 6 · preuve :
- [ ] **3.12.10** Détail d'un segment : tous les passages classés (date, vitesse) ; un appui ouvre la sortie · jalon 6 · preuve :
- [ ] **3.12.11** Renommer ou supprimer un segment ; les sorties ne sont pas touchées · jalon 6 · preuve :

## 3.13 Météo

- [ ] **3.13.1** Open-Meteo avec les modèles de Météo-France, sans clé ni compte ; mention CC BY 4.0 et lien vers Open-Meteo sous la météo · jalon 9 · preuve :
- [ ] **3.13.2** Position envoyée arrondie à deux décimales · jalon 9 · preuve :
- [ ] **3.13.3** Pastille sur la carte : ciel, température, vent · jalon 9 · preuve :
- [ ] **3.13.4** Feuille « Météo », maintenant : ciel, température, ressenti, vent, rafales, direction · jalon 9 · preuve :
- [ ] **3.13.5** Feuille « Météo » : vent « de face », « de dos » ou « de côté » selon ma direction · jalon 9 · preuve :
- [ ] **3.13.6** Feuille « Météo » : pluie des deux prochaines heures, par quart d'heure · jalon 9 · preuve :
- [ ] **3.13.7** Feuille « Météo » : heure par heure sur 24 h, passage au lendemain marqué · jalon 9 · preuve :
- [ ] **3.13.8** Feuille « Météo », le long de l'itinéraire préparé ou suivi : départ « Maintenant » ou à l'une des heures rondes proposées · jalon 9 · preuve :
- [ ] **3.13.9** Feuille « Météo », le long de l'itinéraire : au départ, à quelques points et à l'arrivée, à l'heure de passage estimée d'après mon allure et le relief · jalon 9 · preuve :
- [ ] **3.13.10** Feuille « Météo », le long de l'itinéraire : un résumé (« 11 à 14° · vent de face 15 km/h · pluie vers 15:30 (km 24) ») · jalon 9 · preuve :
- [ ] **3.13.11** En guidage : « Sur la suite du trajet » · jalon 9 · preuve :
- [ ] **3.13.12** Météo du trajet demandée seulement quand on la regarde, jamais à chaque point tracé · jalon 9 · preuve :
- [ ] **3.13.13** Rien n'est redemandé avant 10 min ou 4 km · jalon 9 · preuve :
- [ ] **3.13.14** Sans réseau, les dernières prévisions servent tant qu'elles couvrent l'heure qu'il est (gardées sur le disque) · jalon 9 · preuve :
- [ ] **3.13.15** La météo n'allume jamais le GPS : elle prend la dernière position connue · jalon 9 · preuve :
- [ ] **3.13.16** Alerte pluie (réglage), pendant une sortie ou un guidage : quand la pluie est à moins de 30 min ; mise à jour toutes les 2 min, le réseau toutes les 10 · jalon 9 · preuve :
- [ ] **3.13.17** Alerte pluie : une seule fois par averse, pas plus d'une fois par 45 min, jamais pour une averse déjà en cours au départ · jalon 9 · preuve :
- [ ] **3.13.18** Alerte pluie : vibration et notification silencieuse, et la voix si le guidage vocal est activé ; jamais de son de notification · jalon 9 · preuve :
- [ ] **3.13.19** Heure de la pluie ramenée au début de la période (chez Open-Meteo, celle datée de 15 h est tombée entre 14 h et 15 h) · jalon 9 · preuve :

## 3.14 Cartes hors ligne

- [ ] **3.14.1** Écran « Cartes hors ligne » : la liste des régions du catalogue, leur taille, la date des données OpenStreetMap · jalon 5 · preuve :
- [ ] **3.14.2** Télécharger une région, suivre l'avancement, annuler · jalon 5 · preuve :
- [ ] **3.14.3** « Installée », « Mise à jour disponible » (avec sa taille) · jalon 5 · preuve :
- [ ] **3.14.4** Supprimer une région (confirmation) · jalon 5 · preuve :
- [ ] **3.14.5** Place occupée et place libre · jalon 5 · preuve :
- [ ] **3.14.6** Emplacement des prochains téléchargements : téléphone ou carte SD · jalon 5 · preuve :
- [ ] **3.14.7** « Wi-Fi uniquement », activé par défaut · jalon 5 · preuve :
- [ ] **3.14.8** « Actualiser la liste » · jalon 5 · preuve :
- [ ] **3.14.9** Après le premier téléchargement : « La carte hors ligne est prête », « Utiliser la carte hors ligne » · jalon 5 · preuve :
- [ ] **3.14.10** Fichiers dans le dossier privé de l'appli, avec une notice .json par fichier vérifié (empreinte, taille) · jalon 5 · preuve :
- [ ] **3.14.11** Téléchargements par le DownloadManager d'Android : reprise après coupure, attente du Wi-Fi, notification · jalon 5 · preuve :
- [ ] **3.14.12** Empreinte SHA-256 vérifiée après chaque téléchargement · jalon 5 · preuve :
- [ ] **3.14.13** Attente expliquée avec sa raison : pas de réseau, itinérance, ou « En attente du Wi-Fi. Pour télécharger avec ton forfait, désactive « Wi-Fi uniquement » en bas de la page. » · jalon 5 · preuve :
- [ ] **3.14.14** Changer « Wi-Fi uniquement » redemande les téléchargements pas encore commencés ; ceux qui ont commencé gardent leur règle · jalon 5 · preuve :
- [ ] **3.14.15** Une région = fond Protomaps (zooms 0 à 15), surcouche vélo (6 à 14), relief Mapterhorn (0 à 12) et données d'itinéraire BRouter en carrés d'un degré · jalon 5 · preuve :
- [ ] **3.14.16** Carrés partagés entre régions voisines, supprimés quand plus aucune ne s'en sert · jalon 5 · preuve :
- [ ] **3.14.17** Une vue d'ensemble de la France · jalon 5 · preuve :
- [ ] **3.14.18** Carte affichée sans réseau, depuis les fichiers du téléphone (tuile absente = 404, plage de polices absente = réponse vide) · jalon 5 · preuve :
- [ ] **3.14.19** Plusieurs régions réunies sur une même carte · jalon 5 · preuve :
- [ ] **3.14.20** Fond hors ligne affiché sans attendre le réseau (MapLibre.setConnected(true)) · jalon 5 · preuve :
- [ ] **3.14.21** Les mêmes fichiers servent à l'altitude sans réseau, aux noms de rue du guidage et au calcul des itinéraires · jalon 8 · preuve :

## 3.15 Altitude et dénivelé

- [ ] **3.15.1** Altitude GPS lissée (filtre de Kalman réglé par balayage sur des sorties simulées), seuil de dénivelé de 8 m · jalon 3 · preuve :
- [ ] **3.15.2** Dans une région téléchargée, l'affichage suit le relief hors ligne (seuil de 2 m) · jalon 5 · preuve :
- [ ] **3.15.3** La trace enregistre toujours l'altitude GPS · jalon 3 · preuve :
- [ ] **3.15.4** À la fin d'une sortie, altitude remplacée par celle de l'IGN si le réseau répond ; un réglage, activé par défaut · jalon 5 · preuve :
- [ ] **3.15.5** Sinon, par le relief des cartes hors ligne · jalon 5 · preuve :
- [ ] **3.15.6** Viaducs et tunnels gardés grâce à l'altitude GPS · jalon 5 · preuve :
- [ ] **3.15.7** Sans réseau ni carte, l'altitude GPS est gardée et le recalage retenté aux lancements suivants · jalon 5 · preuve :

## 3.16 Réglages, liste exacte

- [ ] **3.16.1** En tête, version github : « VeloGo x.y.z est disponible » et « Télécharger », quand une mise à jour existe · jalon 9 · preuve :
- [ ] **3.16.2** Pendant la sortie : « Pause automatique » (oui), « Écran toujours allumé » (oui), « Luminosité au maximum » (non) · jalon 9 · preuve :
- [ ] **3.16.3** Cartes : « Cartes hors ligne » · jalon 9 · preuve :
- [ ] **3.16.4** Itinéraires et guidage : « Guidage vocal » (non), « Vibration » (oui), « Allure » (Tranquille, Normale, Sportive) · jalon 9 · preuve :
- [ ] **3.16.5** Météo : « Afficher la météo » (oui), « Alerte pluie » (oui) · jalon 9 · preuve :
- [ ] **3.16.6** Affichage : thème Automatique, Clair ou Sombre · jalon 9 · preuve :
- [ ] **3.16.7** Altitude et dénivelé : « Recaler sur le relief IGN en ligne » (oui) · jalon 9 · preuve :
- [ ] **3.16.8** Mes données : « Sauvegarder mes sorties », un ZIP de fichiers GPX 1.1, un par sortie, un <trkseg> par morceau entre deux pauses, une balise <src> pour l'origine de l'altitude · jalon 6 · preuve :
- [ ] **3.16.9** Sauvegarde rangée où je veux, par le sélecteur de fichiers d'Android, sans autorisation de stockage · jalon 6 · preuve :
- [ ] **3.16.10** « Importer des sorties » : un ZIP de VeloGo ou des GPX d'une autre appli, vitesses recalculées · jalon 6 · preuve :
- [ ] **3.16.11** Import sans doublon (même départ à une minute près), avec un bilan : sorties ajoutées, déjà présentes, illisibles · jalon 6 · preuve :
- [ ] **3.16.12** Import : meilleurs temps et segments recalculés pour les nouvelles sorties · jalon 6 · preuve :
- [ ] **3.16.13** Fiabilité de l'enregistrement : économie de batterie (état et bouton) · jalon 9 · preuve :
- [ ] **3.16.14** Fiabilité : « Samsung : jamais en veille » ouvre la liste de Samsung, sur les Samsung seulement · jalon 9 · preuve :
- [ ] **3.16.15** Fiabilité : notification (Android 13 et plus) · jalon 9 · preuve :
- [ ] **3.16.16** VeloGo : la version, « Confidentialité », « Sources et licences » · jalon 9 · preuve :
- [ ] **3.16.17** Version github : « Vérifier » et « Vérifier automatiquement » · jalon 9 · preuve :
- [ ] **3.16.18** Version play : « Les mises à jour arrivent par Google Play. » · jalon 9 · preuve :
- [ ] **3.16.19** Choix retenus hors des réglages : fond de carte, accord pour Mapbox, orientation de la carte · jalon 4 · preuve :
- [ ] **3.16.20** Choix retenus hors des réglages : emplacement des cartes hors ligne, « Wi-Fi uniquement » · jalon 5 · preuve :
- [ ] **3.16.21** Choix retenus hors des réglages : vélo et préférence d'itinéraire · jalon 7 · preuve :

## 3.17 Confidentialité et mentions

Déjà comptés ailleurs : les mentions des cartes, cliquables (3.5.10), et le lien vers Open-Meteo (3.13.1).

- [ ] **3.17.1** docs/CONFIDENTIALITE.md, seule source : recopié dans l'appli à la fabrication, affiché dans Réglages > Confidentialité · jalon 9 · preuve :
- [ ] **3.17.2** L'explication donnée avant la position nomme Open-Meteo et l'IGN, et dit que rien n'y porte mon nom ni un identifiant · jalon 9 · preuve :
- [ ] **3.17.3** « Sources et licences » : chaque carte, chaque donnée, chaque logiciel, la police et les icônes, avec la licence et un lien · jalon 9 · preuve :
- [ ] **3.17.4** Dans « Sources et licences », l'avertissement « Sur la route » : les cartes et les itinéraires d'OpenStreetMap peuvent être incomplets ou dépassés ; sur place, la signalisation et le code de la route font foi ; ne pas manipuler le téléphone en roulant · jalon 9 · preuve :

## 3.18 Mises à jour

- [ ] **3.18.1** Version github : lit les Releases du dépôt, ignore les brouillons, garde les étiquettes exactement vX.Y.Z qui ont un fichier .apk · jalon 9 · preuve :
- [ ] **3.18.2** Elle propose le plus grand Z, s'il dépasse son versionCode, même si la Release est marquée « pre-release » · jalon 9 · preuve :
- [ ] **3.18.3** Recherche au lancement, au plus deux fois par jour, ou à la demande · jalon 9 · preuve :
- [ ] **3.18.4** L'installation reste manuelle : le lien de l'APK, puis la confirmation d'Android · jalon 9 · preuve :
- [ ] **3.18.5** La Release « cartes » est ignorée · jalon 9 · preuve :
- [ ] **3.18.6** Version play : aucune recherche de mise à jour · jalon 9 · preuve :

## 3.19 Identité

- [ ] **3.19.1** Chaque écran suit docs/STYLE.md et les images de docs/maquettes/ · jalon 10 · preuve :
- [ ] **3.19.2** Logo toujours posé sur une plaque claire · jalon 10 · preuve :
- [ ] **3.19.3** Couleurs de fonction : vert vif pour agir et pour « Rouler » ; rose pour la trace, le profil, « Terminer » et la pente qui monte ; bleu #1565C0 pour l'itinéraire à suivre et la pluie ; ambre pour ce qui demande attention ; rouge pour les erreurs et la pointe nord · jalon 10 · preuve :
- [ ] **3.19.4** Le jaune n'apparaît nulle part ailleurs que sur le maillot du premier · jalon 10 · preuve :
- [ ] **3.19.5** Ni verre, ni dégradés, ni reflets, ni pilules partout, ni textes d'aide bavards · jalon 10 · preuve :
- [x] **3.19.6** Police Archivo (OFL) pour les textes et les chiffres, icônes Material Symbols (Apache 2.0) ; polices et icônes sous licence libre seulement · jalon 2 · preuve : tests `les textes et les chiffres sont en Archivo, à la bonne graisse et à la bonne largeur` et `les licences de la police et des icônes sont dans l'appli` ; capture `docs/captures/clair/licences.png`
- [ ] **3.19.7** Chiffres lisibles d'un coup d'œil au soleil, même sur un écran LCD peu lumineux · jalon 3 · preuve :
- [ ] **3.19.8** Pendant la sortie, cibles bien plus grandes que 48 dp · jalon 3 · preuve :
- [ ] **3.19.9** Partout ailleurs, cibles d'au moins 48 dp · jalon 10 · preuve :
- [ ] **3.19.10** Rien de l'identité de Strava, Revolut, Spotify, Apple Music ou Plan · jalon 10 · preuve :

## 3.20 Fabrication et vérifications

De 3.20.1 à 3.20.6 : automatiquement, à chaque envoi sur une branche de travail.

- [x] **3.20.1** Les tests, et le lint des deux versions · jalon 2 · preuve : à chaque envoi, `.github/workflows/fabrication.yml`, machine « Tests et contrôles » : tests, captures comparées, lint de github et de play ; au vert le 26/12/2026 (fabrication n° 4), avec la partie commune sur un iPhone simulé
- [x] **3.20.2** APK signé et AAB, même signature vérifiée · jalon 2 · preuve : `outils/signe.sh`, fabrication n° 4, le 26/12/2026 : l'APK et l'AAB portent l'empreinte notée dans `CLAUDE.md` ; essayé avec une clé jetable, il refuse toute autre empreinte
- [x] **3.20.3** Bibliothèques natives compatibles avec les pages de 16 Ko · jalon 2 · preuve : `outils/pages16ko.py`, fabrication n° 4, le 26/12/2026 : bon pour les deux bibliothèques 64 bits de l'APK et de l'AAB ; ses essais : `outils/test_pages16ko.py`
- [ ] **3.20.4** Jeton Mapbox présent quand il doit l'être, et seulement alors · jalon 4 · preuve :
- [ ] **3.20.5** Version github essayée sur un émulateur Android 15 · jalon 3 · preuve :
- [ ] **3.20.6** Version play essayée sur un émulateur Android 15, par l'APK que bundletool tire de l'AAB, avec un itinéraire calculé · jalon 9 · preuve :
- [ ] **3.20.7** Release publiée (APK et AAB) seulement si tout a réussi et après « publie », avec la première section de docs/NOUVEAUTES.md ; cochée juste après la publication · jalon 10 · preuve :
- [x] **3.20.8** Dans le message du dernier commit, « [sans publication] » lance tout sans rien publier, et « [skip ci] » ne lance rien · jalon 2 · preuve : « [sans publication] » : fabrication n° 4, le 26/12/2026, tout lancé jusqu'à la signature, rien de publié ; « [skip ci] » : l'envoi 4823c3b n'a lancé aucune fabrication
- [ ] **3.20.9** « [essai mapbox] », seulement quand le moteur Mapbox change : l'émulateur affiche une vraie carte Mapbox ; sans cette mention, l'essai vérifie que les fonds sont proposés et l'accord demandé, puis annule · jalon 4 · preuve :
- [ ] **3.20.10** Émulateur avec le moteur graphique ANGLE (-gpu swangle_indirect) : textes et position visibles sur les cartes MapLibre · jalon 4 · preuve :
- [ ] **3.20.11** Scénario d'essai : une sortie simulée à Corte, le GPS muet, la pause automatique, la reprise après arrêt forcé, la première ouverture · jalon 3 · preuve :
- [ ] **3.20.12** Scénario d'essai : la boussole, les fonds de carte · jalon 4 · preuve :
- [ ] **3.20.13** Scénario d'essai : le téléchargement d'une région, puis en mode avion la carte et l'altitude · jalon 5 · preuve :
- [ ] **3.20.14** Scénario d'essai : un itinéraire vers un lieu cherché, les trajets, puis en mode avion le tracé au doigt · jalon 7 · preuve :
- [ ] **3.20.15** Scénario d'essai : le guidage, en ligne et en mode avion, et « Terminer » sans avoir arrêté le guidage · jalon 8 · preuve :
- [ ] **3.20.16** Scénario d'essai : la version play installée par-dessus · jalon 9 · preuve :
- [ ] **3.20.17** Captures d'écran et film du démarrage d'une sortie publiés avec la fabrication · jalon 9 · preuve :
- [ ] **3.20.18** Le scénario retrouve les éléments par leur texte ou leur description, et vérifie un itinéraire à l'écran (points bleus comptés) · jalon 9 · preuve :
- [ ] **3.20.19** Le scénario écarte les pannes de l'émulateur sans jamais masquer une panne de l'appli · jalon 9 · preuve :
- [x] **3.20.20** Mémoire des téléchargements écrite avant toute étape qui reçoit le mot de passe de la clé, jamais avec lui · jalon 2 · preuve : la clé n'arrive que sur la machine « Signature », qui n'a pas de mémoire et ne démarre qu'après les deux autres, seules à en écrire une ; journal des fabrications n° 2 et n° 4, le 26/12/2026
- [ ] **3.20.21** Chaque écran a une version « contenu », rendue en image au format du Mi 9 Lite : clair, sombre, tablette · jalon 10 · preuve :
- [ ] **3.20.22** Calculs testés sur l'ordinateur ; itinéraires calculés pour de vrai, sur des données réelles · jalon 7 · preuve :
- [ ] **3.20.23** Au moins 567 tests (208 sur les calculs, 16 sur les itinéraires, 343 sur l'appli) · jalon 10 · preuve :

## 3.21 Communauté, après la version 1.0

Ces cases ne bloquent pas la version 1.0.

- [ ] **3.21.1** Au début du jalon : loi, règles de Google Play et protection des données relues, et accord donné avant de créer un compte ou un serveur · jalon 11 · preuve :
- [ ] **3.21.2** Toute l'appli marche sans compte · jalon 11 · preuve :
- [ ] **3.21.3** L'onglet « Communauté » s'ajoute entre « Rouler » et « Moi » (3.1) ; sans compte, il montre « Roule avec tes amis », « Créer mon compte » et « Continuer sans compte » · jalon 11 · preuve :
- [ ] **3.21.4** Sorties privées (« Toi seul ») tant que je ne les montre pas (« Montrer à mes amis »), sortie par sortie · jalon 11 · preuve :
- [ ] **3.21.5** Départ et arrivée coupés de la trace sur le téléphone, avant l'envoi : le serveur ne les reçoit jamais · jalon 11 · preuve :
- [ ] **3.21.6** Un ami est accepté des deux côtés · jalon 11 · preuve :
- [ ] **3.21.7** Aucun compte inconnu proposé, aucune notification non demandée · jalon 11 · preuve :
- [ ] **3.21.8** « Fil » : les sorties de mes amis, avec « Dring » et des commentaires · jalon 11 · preuve :
- [ ] **3.21.9** Le fil s'arrête aux sorties des 7 derniers jours (« Tu as tout vu ») · jalon 11 · preuve :
- [ ] **3.21.10** « Sorties » : proposer une sortie (date, heure, lieu, itinéraire, allure) et s'inscrire (« Je viens ») · jalon 11 · preuve :
- [ ] **3.21.11** « Accueil » montre la prochaine sortie de groupe (3.10) · jalon 11 · preuve :
- [ ] **3.21.12** « Classement » : entre amis, sur la semaine, remis à zéro le lundi · jalon 11 · preuve :
- [ ] **3.21.13** Trois maillots : la distance (jaune), la montée (chevrons roses), la régularité (bandes vertes) · jalon 11 · preuve :
- [ ] **3.21.14** Qui porte le jaune le garde à côté de son nom dans tout l'onglet · jalon 11 · preuve :
- [ ] **3.21.15** Les mots « Maillot Jaune » n'apparaissent ni dans l'appli ni dans sa fiche : un maillot uni et le mot « Distance » · jalon 11 · preuve :
- [ ] **3.21.16** Le compte : un pseudo, 15 ans ou plus, des conditions acceptées avant de montrer quoi que ce soit · jalon 11 · preuve :
- [ ] **3.21.17** Signaler et bloquer une personne, une sortie ou un commentaire ; c'est moi qui traite les signalements · jalon 11 · preuve :
- [ ] **3.21.18** Supprimer son compte dans l'appli et depuis une page web · jalon 11 · preuve :
- [ ] **3.21.19** Serveur gratuit ; les traces y vont allégées · jalon 11 · preuve :
- [ ] **3.21.20** Politique de confidentialité complétée avant l'ouverture · jalon 11 · preuve :

## Écrans dessinés

Une case par écran de [STYLE.md](STYLE.md), avec le numéro de son image. Cochée, elle dit que l'écran est dessiné, contrôlé et
regardé, rien de plus : la fonction reste à faire, dans sa propre case, plus haut. Les images sont dans `docs/maquettes/`.

Preuve commune, le 25/12/2026 : `node controle.mjs`, sans défaut, sur ces 98 images, puis sur les écrans du téléphone aux textes
agrandis (130 % en roulant, 200 % ailleurs ; ceux de la tablette, à 130 %, en roulant seulement). Contrastes, zones de touche,
textes coupés ou superposés, boutons cachés ou hors de l'écran, et les 183 textes cités par la partie 3 du cahier des charges :
163 sont sur un écran ; les 20 autres ont leur raison, écrite dans `docs/maquettes/sources/controle.mjs`.

- [x] **É0** Les écrans sont validés, le style est figé · jalon 1 · preuve : « Je valide le jalon 1 », le 25/12/2026, avec trois corrections, faites le jour même : le 9 ; les 12 et 47 ; les 22 et 49
- [x] **É9** En selle, GPS perdu · jalon 1 · preuve : `clair/9-gps-perdu.webp`, `sombre/9-gps-perdu.webp`
- [x] **É11** Guidage, avec ou sans enregistrement · jalon 1 · preuve : `clair/11-guidage.webp`, `sombre/11-guidage.webp`, `clair/11-guidage-seul.webp`, `sombre/11-guidage-seul.webp`
- [x] **É12** Hors itinéraire, avec une alerte qui ne tient pas à la seule couleur · jalon 1 · preuve : `clair/12-hors-itineraire.webp`, `sombre/12-hors-itineraire.webp`
- [x] **É13** Arrivée · jalon 1 · preuve : `clair/13-arrivee.webp`, `sombre/13-arrivee.webp`
- [x] **É14** Guidage, côté chiffres · jalon 1 · preuve : `clair/14-guidage-chiffres.webp`, `sombre/14-guidage-chiffres.webp`
- [x] **É15** La sortie sur la carte · jalon 1 · preuve : `clair/15-sortie-sur-la-carte.webp`, `sombre/15-sortie-sur-la-carte.webp`
- [x] **É16** « EN PAUSE » et « À L'ARRÊT » · jalon 1 · preuve : `clair/16-en-pause.webp`, `sombre/16-en-pause.webp`, `clair/16-a-l-arret.webp`, `sombre/16-a-l-arret.webp`
- [x] **É17** Première ouverture · jalon 1 · preuve : `clair/17-premiere-ouverture.webp`, `sombre/17-premiere-ouverture.webp`
- [x] **É18** Signal GPS · jalon 1 · preuve : `clair/18-signal-gps.webp`, `sombre/18-signal-gps.webp`
- [x] **É19** Fond de carte · jalon 1 · preuve : `clair/19-fond-de-carte.webp`, `sombre/19-fond-de-carte.webp`
- [x] **É20** Météo · jalon 1 · preuve : `clair/20-meteo.webp`, `sombre/20-meteo.webp`
- [x] **É21** Météo du trajet · jalon 1 · preuve : `clair/21-meteo-du-trajet.webp`, `sombre/21-meteo-du-trajet.webp`
- [x] **É22** Itinéraires, carte vierge et calcul en cours · jalon 1 · preuve : `clair/22-carte-vierge.webp`, `sombre/22-carte-vierge.webp`, `clair/22-calcul-en-cours.webp`, `sombre/22-calcul-en-cours.webp`
- [x] **É23** Chercher un lieu · jalon 1 · preuve : `clair/23-chercher-un-lieu.webp`, `sombre/23-chercher-un-lieu.webp`
- [x] **É24** Un point touché · jalon 1 · preuve : `clair/24-point-touche.webp`, `sombre/24-point-touche.webp`
- [x] **É25** Détails du tracé · jalon 1 · preuve : `clair/25-details-du-trace.webp`, `sombre/25-details-du-trace.webp`
- [x] **É26** Mes itinéraires · jalon 1 · preuve : `clair/26-mes-itineraires.webp`, `sombre/26-mes-itineraires.webp`
- [x] **É27** Partager un itinéraire · jalon 1 · preuve : `clair/27-partager.webp`, `sombre/27-partager.webp`
- [x] **É28** L'affiche · jalon 1 · preuve : `clair/28-affiche.webp`
- [x] **É29** Cartes hors ligne, dans toutes leurs situations · jalon 1 · preuve : `clair/29-cartes-hors-ligne.webp`, `sombre/29-cartes-hors-ligne.webp`
- [x] **É30** Accueil, sans la communauté · jalon 1 · preuve : `clair/30-accueil.webp`, `sombre/30-accueil.webp`
- [x] **É31** Détail d'une sortie, sans la communauté · jalon 1 · preuve : `clair/31-detail-sortie.webp`, `sombre/31-detail-sortie.webp`
- [x] **É32** Moi, sans la communauté · jalon 1 · preuve : `clair/32-moi.webp`, `sombre/32-moi.webp`
- [x] **É33** Mes sorties par mois · jalon 1 · preuve : `clair/33-mes-sorties.webp`, `sombre/33-mes-sorties.webp`
- [x] **É34** Statistiques et records · jalon 1 · preuve : `clair/34-statistiques.webp`, `sombre/34-statistiques.webp`
- [x] **É35** Mes segments · jalon 1 · preuve : `clair/35-mes-segments.webp`, `sombre/35-mes-segments.webp`
- [x] **É36** Un segment · jalon 1 · preuve : `clair/36-segment.webp`, `sombre/36-segment.webp`
- [x] **É37** Créer un segment · jalon 1 · preuve : `clair/37-creer-un-segment.webp`, `sombre/37-creer-un-segment.webp`
- [x] **É38** Réglages, versions GitHub et Google Play · jalon 1 · preuve : `clair/38-reglages.webp`, `sombre/38-reglages.webp`, `clair/38-reglages-google-play.webp`, `sombre/38-reglages-google-play.webp`
- [x] **É39** Confidentialité (texte provisoire), sources et licences · jalon 1 · preuve : `clair/39-confidentialite.webp`, `sombre/39-confidentialite.webp`, `clair/39-sources-et-licences.webp`, `sombre/39-sources-et-licences.webp`
- [x] **É40** Planche des écrans vides · jalon 1 · preuve : `clair/40-ecrans-vides.webp`, `sombre/40-ecrans-vides.webp`
- [x] **É41** Planche des messages et des erreurs · jalon 1 · preuve : `clair/41-messages-et-erreurs.webp`, `sombre/41-messages-et-erreurs.webp`
- [x] **É42** Planche des menus et des confirmations · jalon 1 · preuve : `clair/42-menus-et-confirmations.webp`, `sombre/42-menus-et-confirmations.webp`
- [x] **É43** Tablette, accueil · jalon 1 · preuve : `tablette/43-accueil-clair.webp`, `tablette/43-accueil-sombre.webp`
- [x] **É44** Tablette, itinéraires · jalon 1 · preuve : `tablette/44-itineraires-clair.webp`, `tablette/44-itineraires-sombre.webp`
- [x] **É45** Tablette, en selle · jalon 1 · preuve : `tablette/45-en-selle-clair.webp`, `tablette/45-en-selle-sombre.webp`
- [x] **É46** Tablette, guidage · jalon 1 · preuve : `tablette/46-guidage-clair.webp`, `tablette/46-guidage-sombre.webp`
- [x] **É47** Page des composants · jalon 1 · preuve : `clair/47-composants.webp`, `sombre/47-composants.webp`
- [x] **É48** Rouler, quatre onglets, avec ou sans itinéraire · jalon 1 · preuve : `clair/48-rouler.webp`, `sombre/48-rouler.webp`, `clair/48-rouler-avec-itineraire.webp`, `sombre/48-rouler-avec-itineraire.webp`
- [x] **É49** Itinéraires, quatre onglets, et un itinéraire enregistré, rouvert · jalon 1 · preuve : `clair/49-itineraires.webp`, `sombre/49-itineraires.webp`, `clair/49-itineraire-rouvert.webp`, `sombre/49-itineraire-rouvert.webp`
- [x] **É50** Notification, écran verrouillé, avec « Pause » et « Reprendre », et l'alerte pluie · jalon 1 · preuve : `clair/50-notification.webp`, `sombre/50-notification.webp`
- [x] **É51** Écran de démarrage, avec une petite copie du logo · jalon 1 · preuve : `clair/51-demarrage.webp`
- [x] **É52** Accord avant la première carte Mapbox · jalon 1 · preuve : `clair/52-accord-mapbox.webp`, `sombre/52-accord-mapbox.webp`
