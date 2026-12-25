package fr.velogo.noyau.carte

import okio.Buffer
import okio.FileHandle

/** Une tuile d'une carte inventée ; [repetitions] : combien de tuiles de suite ont ce contenu. */
class Entree(val tuile: Tuile, val contenu: String, val repetitions: Int = 1)

/** Une carte PMTiles sans compression, avec un sommaire de second niveau par liste. */
fun carteInventee(vararg listes: List<Entree>): FileHandle {
    val contenus = Buffer()
    val sommaires = Buffer()
    val premierNiveau = mutableListOf<LigneDeSommaire>()
    for (liste in listes) {
        val lignes = liste.map { entree ->
            val position = contenus.size
            contenus.writeUtf8(entree.contenu)
            LigneDeSommaire(entree.tuile.numero, position, entree.contenu.length, entree.repetitions)
        }
        val octets = sommaire(lignes)
        premierNiveau += LigneDeSommaire(liste.first().tuile.numero, sommaires.size, octets.size, repetitions = 0)
        sommaires.write(octets)
    }
    val racine = sommaire(premierNiveau)
    val fichier = Buffer().writeUtf8("PMTiles").writeByte(3)
    val positions = listOf(127L, racine.size.toLong(), 0L, 0L, 127L + racine.size, sommaires.size, 127L + racine.size + sommaires.size, contenus.size)
    for (nombre in positions + listOf(0L, 0L, 0L)) fichier.writeLongLe(nombre) // onze nombres : les adresses, puis trois comptes
    fichier.write(byteArrayOf(1, 1, 1, 1, 2, 2)).write(ByteArray(25)) // rangée, sans compression, tuiles vectorielles, zoom 2
    fichier.write(racine).writeAll(sommaires)
    fichier.writeAll(contenus)
    return FichierEnMemoire(fichier.readByteArray())
}

private fun sommaire(lignes: List<LigneDeSommaire>): ByteArray {
    val octets = Buffer()
    octets.varint(lignes.size.toLong())
    lignes.forEachIndexed { rang, ligne -> octets.varint(ligne.numero - if (rang == 0) 0 else lignes[rang - 1].numero) }
    lignes.forEach { octets.varint(it.repetitions.toLong()) }
    lignes.forEach { octets.varint(it.taille.toLong()) }
    lignes.forEachIndexed { rang, ligne ->
        val suite = rang > 0 && ligne.position == lignes[rang - 1].let { it.position + it.taille }
        octets.varint(if (suite) 0 else ligne.position + 1)
    }
    return octets.readByteArray()
}

private fun Buffer.varint(nombre: Long) {
    var reste = nombre
    while (reste >= 0x80) {
        writeByte((reste and 0x7F or 0x80).toInt())
        reste = reste ushr 7
    }
    writeByte(reste.toInt())
}

private class FichierEnMemoire(private val octets: ByteArray) : FileHandle(readWrite = false) {
    override fun protectedRead(fileOffset: Long, array: ByteArray, arrayOffset: Int, byteCount: Int): Int {
        if (fileOffset >= octets.size) return -1
        val taille = minOf(byteCount, octets.size - fileOffset.toInt())
        octets.copyInto(array, arrayOffset, fileOffset.toInt(), fileOffset.toInt() + taille)
        return taille
    }

    override fun protectedSize() = octets.size.toLong()
    override fun protectedClose() = Unit
    override fun protectedFlush() = Unit
    override fun protectedWrite(fileOffset: Long, array: ByteArray, arrayOffset: Int, byteCount: Int) = error("en lecture seule")
    override fun protectedResize(size: Long) = error("en lecture seule")
}
