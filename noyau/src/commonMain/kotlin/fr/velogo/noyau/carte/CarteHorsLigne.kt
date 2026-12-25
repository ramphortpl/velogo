package fr.velogo.noyau.carte

import fr.velogo.noyau.Lieu
import okio.Buffer
import okio.BufferedSource
import okio.FileHandle
import okio.GzipSource
import okio.buffer
import okio.use

/** Le fichier n'est pas une carte que VeloGo sait lire. */
class CarteIllisible(message: String) : Exception(message)

/**
 * Une carte posée sur l'appareil : un fichier PMTiles, où l'on prend une tuile sans lire le reste. L'appelant ouvre et ferme [fichier].
 *
 * Le format : https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md. En tête, l'adresse des sommaires et des tuiles ;
 * un sommaire dit où se trouve chaque tuile, ou renvoie à un sommaire de second niveau.
 */
class CarteHorsLigne(private val fichier: FileHandle) {
    private val sommairesSuivants: Long
    private val tuiles: Long
    private val sommairesCompresses: Boolean
    private val tuilesCompressees: Boolean
    private val premierSommaire: List<LigneDeSommaire>

    /** Les zooms que la carte contient. */
    val zooms: IntRange

    init {
        val entete = Buffer().write(lis(0, TAILLE_ENTETE))
        if (entete.readUtf8(7) != "PMTiles" || entete.readByte().toInt() != 3) throw CarteIllisible("pas un fichier PMTiles 3")
        val adresses = List(11) { entete.readLongLe() }
        entete.skip(1)
        sommairesCompresses = compression(entete.readByte())
        tuilesCompressees = compression(entete.readByte())
        entete.skip(1)
        zooms = entete.readByte()..entete.readByte()
        sommairesSuivants = adresses[4]
        tuiles = adresses[6]
        premierSommaire = sommaire(adresses[0], adresses[1].toInt())
    }

    /** Le contenu d'une tuile, décompressé, ou null si la carte ne l'a pas. */
    fun tuile(tuile: Tuile): ByteArray? {
        val numero = tuile.numero
        var sommaire = premierSommaire
        while (true) {
            val rang = sommaire.binarySearch { it.numero.compareTo(numero) }
            val ligne = sommaire.getOrNull(if (rang >= 0) rang else -rang - 2) ?: return null // la dernière qui commence avant
            if (ligne.repetitions > 0) {
                return if (numero < ligne.numero + ligne.repetitions) lis(tuiles + ligne.position, ligne.taille, tuilesCompressees) else null
            }
            sommaire = sommaire(sommairesSuivants + ligne.position, ligne.taille)
        }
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
        val octets = Buffer().write(lis(position, taille, sommairesCompresses))
        val nombre = octets.readVarint().toInt()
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

    private fun lis(position: Long, taille: Int, compresse: Boolean = false): ByteArray =
        fichier.source(position).buffer().use { source ->
            if (!source.request(taille.toLong())) throw CarteIllisible("fichier coupé")
            val octets = source.readByteArray(taille.toLong())
            if (compresse) GzipSource(Buffer().write(octets)).buffer().use { it.readByteArray() } else octets
        }

    private fun compression(code: Byte) = when (code.toInt()) {
        1 -> false
        2 -> true
        else -> throw CarteIllisible("compression $code inconnue")
    }

    private companion object {
        const val TAILLE_ENTETE = 127
    }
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
