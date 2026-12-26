package fr.velogo.noyau.carte

import okio.Buffer

/**
 * Une tuile vectorielle : des couches (routes, eau, bâtiments…), et dans chacune des objets qui portent des attributs.
 *
 * Le format : https://github.com/mapbox/vector-tile-spec/tree/master/2.1, écrit en Protocol Buffers. Les numéros des champs
 * viennent de là. Le dessin des objets n'est pas lu.
 */
class TuileVectorielle(private val octets: ByteArray) {

    /**
     * Les attributs de chaque objet de cette couche. Les valeurs sont des textes, des nombres ou des booléens.
     *
     * @throws CarteIllisible si la tuile est abîmée
     */
    fun objets(couche: String): List<Map<String, Any>> = lecture {
        val objets = mutableListOf<Map<String, Any>>()
        Buffer().write(octets).champs { numero, valeur ->
            if (numero == 3) objets += attributs(valeur as Buffer, couche)
        }
        objets
    }

    private fun attributs(couche: Buffer, voulue: String): List<Map<String, Any>> {
        var nom = ""
        val cles = mutableListOf<String>()
        val valeurs = mutableListOf<Any>()
        val etiquettes = mutableListOf<List<Int>>()
        couche.champs { numero, contenu ->
            when (numero) {
                1 -> nom = (contenu as Buffer).readUtf8()
                2 -> etiquettes += etiquettes(contenu as Buffer)
                3 -> cles += (contenu as Buffer).readUtf8()
                4 -> valeurs += valeur(contenu as Buffer)
            }
        }
        if (nom != voulue) return emptyList()
        return etiquettes.map { paires -> paires.chunked(2).associate { (cle, valeur) -> cles[cle] to valeurs[valeur] } }
    }

    /** Les étiquettes d'un objet : le rang d'une clé, le rang de sa valeur, et ainsi de suite. */
    private fun etiquettes(objet: Buffer): List<Int> {
        val rangs = mutableListOf<Int>()
        objet.champs { numero, contenu ->
            if (numero == 2) with(contenu as Buffer) { while (!exhausted()) rangs += readVarint().toInt() }
        }
        return rangs
    }

    private fun valeur(octets: Buffer): Any {
        var valeur: Any = ""
        octets.champs { numero, contenu ->
            valeur = when (numero) {
                1 -> (contenu as Buffer).readUtf8()
                2 -> Float.fromBits((contenu as Long).toInt())
                3 -> Double.fromBits(contenu as Long)
                6 -> (contenu as Long).let { (it ushr 1) xor -(it and 1) } // un nombre signé, plié en zigzag
                7 -> contenu as Long != 0L
                else -> contenu // 4 et 5 : un entier
            }
        }
        return valeur
    }
}

/** Passe en revue les champs d'un message : son numéro, puis un nombre ou, pour un texte ou un message, ses octets. */
private inline fun Buffer.champs(lis: (numero: Int, contenu: Any) -> Unit) {
    while (!exhausted()) {
        val cle = readVarint().toInt()
        val contenu: Any = when (val sorte = cle and 7) {
            0 -> readVarint()
            1 -> readLongLe()
            2 -> Buffer().also { it.write(this, readVarint()) }
            5 -> readIntLe().toLong()
            else -> throw CarteIllisible("tuile abîmée : champ de sorte $sorte")
        }
        lis(cle ushr 3, contenu)
    }
}
