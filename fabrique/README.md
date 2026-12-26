# La fabrique

Prépare sur l'ordinateur les données qui vont dans l'appli. Pour l'instant, deux petits morceaux de Corte, dans `corte/` : les
routes pour calculer un itinéraire, et la carte. `corte.sh` les refait. Ils servent aux tests et aux « Essais techniques » de
« VeloGo essai ». La carte garde ses sept couches, et pas seulement les routes que demande le cahier des charges (4.8) : elle reste
petite, et servira aussi à dessiner la carte dans les tests du jalon 4.

Le long trajet de ces essais, de Corte à Ajaccio, demande toute la Corse. Ses 5 Mo ne sont pas dans le dépôt :

```bash
python3 fabrique/decoupe_rd5.py E8_N41 E8_N42 E9_N41 E9_N42 E9_N43 --vers corse
VELOGO_CORSE=$PWD/corse ./gradlew :itineraire:test                               # sur l'ordinateur
adb push corse/. /sdcard/Android/data/fr.velogo.mobile.essai/files/corse/        # sur le téléphone, la page ouverte une fois
```

Données : © les contributeurs d'OpenStreetMap, licence [ODbL](https://www.openstreetmap.org/copyright). Itinéraires : données de
[BRouter](https://brouter.de/brouter/segments4/). Carte : [Protomaps](https://protomaps.com).
