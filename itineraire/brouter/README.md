# BRouter, dans VeloGo

Le moteur d'itinéraire de [BRouter](https://github.com/abrensch/brouter), version **1.7.10** (étiquette `v1.7.10`, commit
`4d2639af77ea5ed9c30d3e400764eb6f9e8522da`), copié tel quel : il n'est pas publié sur Maven. Licence MIT, dans [LICENSE](LICENSE).

Copiés : les dossiers `src/main/java` de `brouter-util`, `brouter-codec`, `brouter-expressions`, `brouter-mapaccess` et
`brouter-core`. Les profils `fastbike.brf`, `trekking.brf`, `mtb.brf` et la table `lookups.dat` (`misc/profiles2`) sont dans les
ressources du module `itineraire`, sans changement.

## Ce qui a changé

1. `btools/mapaccess/NodesCache.java`, méthode `fileForSegment` : les données se cherchent par carrés d'un degré
   (« dalle-E9_N42.rd5 ») au lieu des dalles de 5° (« E5_N40.rd5 »). `fabrique/decoupe_rd5.py` les découpe.
2. `btools/router/LectureVeloGo.java`, ajouté : donne à lire les consignes et les attributs des voies.

## Pourquoi pas la 1.7.11

`lookups.dat` doit porter le même numéro que les données. Le 25/12/2026, celles de brouter.de portaient encore le 11.2, celui de la
1.7.10 ; la 1.7.11 va avec le 11.3. Pour passer à une autre version : recopier ces dossiers, refaire les deux changements, puis
lancer `./gradlew :itineraire:test`, qui compare les trajets à ceux de brouter.de.
