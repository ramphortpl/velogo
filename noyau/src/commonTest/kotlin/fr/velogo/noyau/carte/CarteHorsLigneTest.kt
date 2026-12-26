package fr.velogo.noyau.carte

import fr.velogo.noyau.Lieu
import fr.velogo.noyau.donneesDeCorte
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull
import kotlin.test.assertTrue
import okio.FileSystem
import okio.SYSTEM
import okio.use

/** Une vraie carte, tirée de celle du monde de Protomaps : le centre de Corte, au zoom 15. */
class CarteHorsLigneTest {
    private val gare = Lieu(42.3010, 9.1584)
    private val citadelle = Lieu(42.3049, 9.1490)

    private fun <T> carteDeCorte(lis: (CarteHorsLigne) -> T): T =
        FileSystem.SYSTEM.openReadOnly(donneesDeCorte / "corte.pmtiles").use { lis(CarteHorsLigne(it)) }

    @Test
    fun de_la_gare_a_la_citadelle_les_noms_des_rues() = carteDeCorte { carte ->
        val noms = carte.nomsDesRues(nordOuest = citadelle, sudEst = gare)
        for (nom in listOf("Avenue du 9 Septembre", "Route de Baliri", "Place d'Armes")) {
            assertTrue(nom in noms, "$nom manque dans $noms")
        }
    }

    @Test
    fun toute_la_carte_a_autant_de_rues_que_pour_maplibre() = carteDeCorte { carte ->
        // 155 : compté avec les décodeurs de Protomaps (pmtiles) et de MapLibre (@mapbox/vector-tile).
        assertEquals(155, carte.nomsDesRues(Lieu(42.33, 9.12), Lieu(42.27, 9.18)).size)
    }

    @Test
    fun une_tuile_hors_de_la_carte_est_absente() = carteDeCorte { carte ->
        assertNull(carte.tuile(Tuile.de(Lieu(48.8566, 2.3522), 15)))
        assertNull(carte.tuile(Tuile.de(gare, 14)))
    }

    @Test
    fun la_carte_dit_ses_zooms() = carteDeCorte { carte ->
        assertEquals(15..15, carte.zooms)
    }

    @Test
    fun un_fichier_qui_n_est_pas_une_carte_est_refuse() {
        FileSystem.SYSTEM.openReadOnly(donneesDeCorte / "dalle-E9_N42.rd5").use { fichier ->
            assertFailsWith<CarteIllisible> { CarteHorsLigne(fichier) }
        }
    }

    /** Une petite carte inventée, sans compression : deux sommaires de deux tuiles, dont une répétée trois fois. */
    private fun surDeuxNiveaux() = carteInventee(
        listOf(Entree(Tuile(2, 0, 0), "a"), Entree(Tuile(2, 1, 0), "bb")),
        listOf(Entree(Tuile(2, 1, 1), "ccc", repetitions = 3), Entree(Tuile(2, 3, 3), "d")),
    )

    @Test
    fun une_grande_carte_range_ses_tuiles_sur_deux_niveaux() {
        surDeuxNiveaux().use { fichier ->
            val lue = CarteHorsLigne(fichier)
            fun texte(x: Int, y: Int) = lue.tuile(Tuile(2, x, y))?.decodeToString()
            assertEquals("a", texte(0, 0))
            assertEquals("bb", texte(1, 0))
            // Le long de la courbe de Hilbert : (1, 1), puis (0, 1), puis (0, 2).
            assertEquals(listOf("ccc", "ccc", "ccc", null), listOf(texte(1, 1), texte(0, 1), texte(0, 2), texte(0, 3)))
            assertEquals("d", texte(3, 3))
        }
    }

    @Test
    fun une_carte_coupee_ou_abimee_est_refusee_sans_autre_erreur() {
        val saine = surDeuxNiveaux().octets
        val coupees = saine.indices.map { saine.copyOf(it) }
        val abimees = saine.indices.flatMap { rang ->
            listOf(0x00, 0x7F, 0x80, 0xFF).map { octet -> saine.copyOf().also { it[rang] = octet.toByte() } }
        }
        for (octets in coupees + abimees) {
            try {
                val carte = CarteHorsLigne(FichierEnMemoire(octets))
                for (x in 0..3) for (y in 0..3) carte.tuile(Tuile(2, x, y))
            } catch (_: CarteIllisible) {
                // La seule erreur permise.
            }
        }
        assertFailsWith<CarteIllisible> { CarteHorsLigne(FichierEnMemoire(coupees.last())).tuile(Tuile(2, 3, 3)) }
    }

    @Test
    fun un_sommaire_qui_renvoie_a_lui_meme_est_refuse() {
        // Sans répétition, une ligne désigne un autre sommaire. Celui-ci, de cinq octets, est à l'adresse 0 : c'est le même.
        carteInventee(listOf(Entree(Tuile(2, 0, 0), "12345", repetitions = 0))).use { fichier ->
            assertFailsWith<CarteIllisible> { CarteHorsLigne(fichier).tuile(Tuile(2, 0, 0)) }
        }
    }

    @Test
    fun une_tuile_abimee_est_refusee_sans_autre_erreur() = carteDeCorte { carte ->
        val saine = checkNotNull(carte.tuile(Tuile.de(gare, 15)))
        val refusees = (saine.indices step saine.size / 300).count { rang ->
            try {
                TuileVectorielle(saine.copyOf().also { it[rang] = (it[rang].toInt() xor 0xFF).toByte() }).objets("roads")
                false
            } catch (_: CarteIllisible) {
                true
            }
        }
        assertTrue(refusees > 0, "aucune tuile abîmée n'a été refusée")
    }

    @Test
    fun les_tuiles_se_numerotent_le_long_de_la_courbe_de_hilbert() {
        // Exemples de la description du format, version 3.
        val exemples = mapOf(
            Tuile(0, 0, 0) to 0L,
            Tuile(1, 0, 0) to 1L,
            Tuile(1, 0, 1) to 2L,
            Tuile(1, 1, 1) to 3L,
            Tuile(1, 1, 0) to 4L,
            Tuile(2, 0, 0) to 5L,
            Tuile(12, 3423, 1763) to 19078479L,
        )
        for ((tuile, numero) in exemples) assertEquals(numero, tuile.numero, "$tuile")
    }

    @Test
    fun un_lieu_tombe_dans_sa_tuile() {
        assertEquals(Tuile(15, 17217, 12127), Tuile.de(gare, 15))
        assertEquals(Tuile(0, 0, 0), Tuile.de(gare, 0))
        assertEquals(Tuile(1, 0, 0), Tuile.de(Lieu(60.0, -120.0), 1))
        assertEquals(Tuile(1, 1, 1), Tuile.de(Lieu(-33.9, 151.2), 1))
    }
}
