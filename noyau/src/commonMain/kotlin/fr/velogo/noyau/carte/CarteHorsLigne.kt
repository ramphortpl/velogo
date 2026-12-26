package fr.velogo.noyau.carte

import fr.velogo.noyau.Lieu
import okio.Buffer
import okio.BufferedSource
import okio.FileHandle
import okio.GzipSource
import okio.buffer
import okio.use

/** Le fichier n'est pas une carte que VeloGo sait lire, ou il est abîmé : un téléchargement coupé, par exemple. */
class CarteIllisible(message: String, cause: Throwable? = null) : Exception(message, cause)

/**
 * Une carte posée sur l'appareil : un fichier PMTiles, où l'on prend une tuile sans lire le reste. L'appelant ouvre et ferme [fichier].
 *
 * Le format : https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md. En tête, l'adresse des sommaires et des tuiles ;
 * un sommaire dit où se trouve chaque tuile, ou renvoie à un sommaire de second niveau.
 */
class CarteHorsLigne(private val fichier: FileHandle) {
    private val entete = lecture { Entete(Buffer().write(lis(0, Entete.TAILLE))) }
    private val premierSommaire = lecture { sommaire(entete.premierSommaire, entete.tailleDuPremierSommaire) }

    /** Les zooms que la carte contient. */
    val zooms get() = entete.zooms

    /**
     * Le contenu d'une tuile, décompressé, ou null si la carte ne l'a pas.
     *
     * @throws CarteIllisible si le fichier est abîmé
     */
    fun tuile(tuile: Tuile): ByteArray? = lecture {
        val numero = tuile.numero
        var sommaire = premierSommaire
        repeat(NIVEAUX) {
            val rang = sommaire.binarySearch { it.numero.compareTo(numero) }
            val ligne = sommaire.getOrNull(if (rang >= 0) rang else -rang - 2) ?: return null // la dernière qui commence avant
            if (ligne.repetitions > 0) {
                if (numero >= ligne.numero + ligne.repetitions) return null
                return lis(entete.tuiles + ligne.position, ligne.taille, entete.tuilesCompressees)
            }
            sommaire = sommaire(entete.sommairesSuivants + ligne.position, ligne.taille)
        }
        throw CarteIllisible("plus de $NIVEAUX sommaires à la suite")
    }

    /** Les noms des rues des tuiles qui vont d'un coin à l'autre de cette zone, au plus grand zoom. */
    fun nomsDesRues(nordOuest: Lieu, sudEst: Lieu): Set<String> {
        val premiere = Tuile.de(nordOuest, zooms.last)
        val derniere = Tuile.de(sudEst, zooms.last)
        val noms = mutableSetOf<String>()
        for (x in premiere.x..derniere.x) {
            for (y in premiere.y..derniere.y) {
                val contenu = tuile(Tuile(zooms.last, x, y)) ?: continue
                TuileVectorielle(contenu).objets("roads").mapNotNullTo(noms) { it["name"] as? String }
            }
        }
        return noms
    }

    private fun sommaire(position: Long, taille: Int): List<LigneDeSommaire> {
        val octets = Buffer().write(lis(position, taille, entete.sommairesCompresses))
        val nombre = octets.readVarint().toInt()
        if (nombre !in 0..octets.size / 4) throw CarteIllisible("sommaire abîmé") // une ligne prend au moins quatre octets
        var numero = 0L
        val numeros = LongArray(nombre) { numero += octets.readVarint(); numero }
        val repetitions = IntArray(nombre) { octets.readVarint().toInt() }
        val tailles = IntArray(nombre) { octets.readVarint().toInt() }
        var suite = 0L
        return List(nombre) { rang ->
            val adresse = octets.readVarint() // 0 : juste après la ligne d'avant
            val debut = if (adresse == 0L) suite else adresse - 1
            suite = debut + tailles[rang]
            LigneDeSommaire(numeros[rang], debut, tailles[rang], repetitions[rang])
        }
    }

    private fun lis(position: Long, taille: Int, compresse: Boolean = false): ByteArray {
        if (position < 0 || taille < 0 || position > fichier.size() - taille) throw CarteIllisible("fichier coupé")
        val octets = fichier.source(position).buffer().use { it.readByteArray(taille.toLong()) }
        return if (compresse) GzipSource(Buffer().write(octets)).buffer().use { it.readByteArray() } else octets
    }

    private companion object {
        /** Autant que le lecteur des auteurs du format. Une carte abîmée pourrait renvoyer d'un sommaire à l'autre sans fin. */
        const val NIVEAUX = 4
    }
}

/** Le début du fichier : où sont les sommaires et les tuiles, s'ils sont compressés, et les zooms de la carte. */
private class Entete(octets: Buffer) {
    val premierSommaire: Long
    val tailleDuPremierSommaire: Int
    val sommairesSuivants: Long
    val tuiles: Long
    val sommairesCompresses: Boolean
    val tuilesCompressees: Boolean
    val zooms: IntRange

    init {
        if (octets.readUtf8(7) != "PMTiles" || octets.readByte().toInt() != 3) throw CarteIllisible("pas un fichier PMTiles 3")
        val adresses = List(11) { octets.readLongLe() }
        premierSommaire = adresses[0]
        tailleDuPremierSommaire = adresses[1].toInt()
        sommairesSuivants = adresses[4]
        tuiles = adresses[6]
        octets.skip(1)
        sommairesCompresses = compression(octets.readByte())
        tuilesCompressees = compression(octets.readByte())
        octets.skip(1)
        zooms = octets.readByte()..octets.readByte()
    }

    private fun compression(code: Byte) = when (code.toInt()) {
        1 -> false
        2 -> true
        else -> throw CarteIllisible("compression $code inconnue")
    }

    companion object {
        const val TAILLE = 127
    }
}

/** Des octets abîmés peuvent faire échouer la lecture n'importe où : l'appelant, lui, n'a qu'une erreur à prévoir. */
internal inline fun <T> lecture(lis: () -> T): T = try {
    lis()
} catch (erreur: CarteIllisible) {
    throw erreur
} catch (erreur: Exception) {
    throw CarteIllisible("carte abîmée", erreur)
}

/** Une ligne d'un sommaire : [repetitions] tuiles de suite au même contenu, ou, si c'est 0, un sommaire de second niveau. */
internal class LigneDeSommaire(val numero: Long, val position: Long, val taille: Int, val repetitions: Int)

/** Un nombre écrit sept bits par sept bits, le plus petit d'abord ; le huitième bit dit s'il y a une suite. */
internal fun BufferedSource.readVarint(): Long {
    var nombre = 0L
    var decalage = 0
    while (true) {
        val octet = readByte().toLong()
        nombre = nombre or (octet and 0x7F shl decalage)
        if (octet >= 0) return nombre
        decalage += 7
    }
}
