package fr.velogo.noyau.carte

import fr.velogo.noyau.Lieu
import kotlin.math.PI
import kotlin.math.asinh
import kotlin.math.tan

/** Une case de la carte du monde. À chaque [zoom], la Terre est un carré de 2^zoom cases de côté ; (0, 0) est au nord-ouest. */
data class Tuile(val zoom: Int, val x: Int, val y: Int) {

    /** Son numéro dans un fichier PMTiles : zoom après zoom, le long d'une courbe de Hilbert, où deux voisines se suivent souvent. */
    internal val numero: Long
        get() {
            var numero = ((1L shl 2 * zoom) - 1) / 3 // toutes les tuiles des zooms plus petits
            var x = x
            var y = y
            var cote = 1 shl zoom shr 1
            while (cote > 0) {
                val est = x and cote != 0
                val sud = y and cote != 0
                numero += cote.toLong() * cote * (if (est) (if (sud) 2 else 3) else (if (sud) 1 else 0))
                if (!sud) {
                    val avant = x
                    x = if (est) cote - 1 - y else y
                    y = if (est) cote - 1 - avant else avant
                }
                cote = cote shr 1
            }
            return numero
        }

    companion object {
        /** La tuile qui contient ce lieu. */
        fun de(lieu: Lieu, zoom: Int): Tuile {
            val cote = 1 shl zoom
            val x = (lieu.longitude + 180) / 360
            val y = (1 - asinh(tan(lieu.latitude * PI / 180)) / PI) / 2
            return Tuile(zoom, (x * cote).toInt().coerceIn(0, cote - 1), (y * cote).toInt().coerceIn(0, cote - 1))
        }
    }
}
