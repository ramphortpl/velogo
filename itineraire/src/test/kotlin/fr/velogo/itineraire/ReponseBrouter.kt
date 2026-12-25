package fr.velogo.itineraire

import fr.velogo.noyau.Lieu

/** Une réponse du site brouter.de, gardée telle quelle le 25/12/2026 dans src/test/resources/brouter.de. */
class ReponseBrouter(nom: String) {
    private val texte = checkNotNull(javaClass.getResource("/brouter.de/$nom.json")) { "$nom.json manque" }.readText()

    val metres = nombre("track-length")
    val montee = nombre("filtered ascend")

    private val coordonnees =
        partie("coordinates").let { Regex("""\[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)]""").findAll(it) }.map { it.destructured }.toList()
    val points = coordonnees.map { (longitude, latitude) -> Lieu(latitude.toDouble(), longitude.toDouble()) }
    val altitudes = coordonnees.map { (_, _, altitude) -> altitude.toDouble() }

    /** Pour chaque consigne : le rang du point, le code du virage et la sortie du giratoire. */
    val consignes = partie("voicehints").let { Regex("""\[(\d+),(\d+),(-?\d+),""").findAll(it) }
        .map { ligne -> ligne.groupValues.drop(1).map(String::toInt) }.toList()

    /** Les mètres parcourus sur chaque sorte de voie. */
    val metresParVoie = partie("messages").lines().drop(2).filter { it.trim().startsWith("[\"") }
        .map { ligne -> Regex("\"([^\"]*)\"").findAll(ligne).map { it.groupValues[1] }.toList() }
        .groupingBy { it[9] }.fold(0) { total, ligne -> total + ligne[3].toInt() }

    private fun nombre(nom: String) = checkNotNull(Regex("\"$nom\": \"(\\d+)\"").find(texte)).groupValues[1].toInt()

    private fun partie(nom: String) = texte.substringAfter("\"$nom\": [").substringBefore("\n        ]")
}
