package fr.velogo.itineraire

import fr.velogo.noyau.Lieu

/** Un trajet calculé, du départ à l'arrivée. */
data class Trajet(
    val metres: Int,
    /** Le dénivelé positif, en mètres, sans les petites bosses qui ne sont que du bruit. */
    val montee: Int,
    val points: List<Point>,
    val consignes: List<Consigne>,
    val voies: List<Voie>,
) {
    /** Un point de la trace. Son altitude, en mètres, manque là où le relief est inconnu. */
    data class Point(val lieu: Lieu, val altitude: Double?)
}

/** Un changement de direction, au point de ce [rang] dans la trace. [sortie] : celle à prendre dans un giratoire, 0 ailleurs. */
data class Consigne(val rang: Int, val virage: Virage, val sortie: Int)

enum class Virage {
    TOUT_DROIT,
    A_GAUCHE,
    LEGEREMENT_A_GAUCHE,
    FRANCHEMENT_A_GAUCHE,
    A_DROITE,
    LEGEREMENT_A_DROITE,
    FRANCHEMENT_A_DROITE,
    RESTER_A_GAUCHE,
    RESTER_A_DROITE,
    DEMI_TOUR,
    GIRATOIRE,
    SORTIR_A_GAUCHE,
    SORTIR_A_DROITE,
}

/** Une partie du trajet sur une même sorte de voie. [attributs] : ceux d'OpenStreetMap, « highway=residential surface=asphalt ». */
data class Voie(val metres: Int, val attributs: String)

/** Aucun trajet entre ces points, ou pas de données à cet endroit. Le message, en anglais, est celui de BRouter. */
class TrajetImpossible(message: String) : Exception(message)
