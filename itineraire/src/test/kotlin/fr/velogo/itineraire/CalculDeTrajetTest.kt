package fr.velogo.itineraire

import fr.velogo.noyau.Lieu
import java.io.File
import kotlin.math.abs
import kotlin.system.measureTimeMillis
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.minutes
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

/** De vrais trajets, sur de vraies données. Le juge est brouter.de, le site des auteurs de BRouter, interrogé le même jour. */
class CalculDeTrajetTest {
    @get:Rule
    val dossier = TemporaryFolder()

    private val gare = Lieu(42.3010, 9.1584)
    private val citadelle = Lieu(42.3049, 9.1490)
    private val corte = Lieu(42.3063, 9.1490)
    private val ajaccio = Lieu(41.9192, 8.7369)

    private fun calcul(donnees: File = File("../fabrique/corte")) = CalculDeTrajet(donnees, dossier.root)

    @Test
    fun `dans Corte, le même trajet que brouter_de, pour les trois vélos`() = runTest {
        for (velo in Velo.entries) {
            compare(ReponseBrouter("court-${velo.profil}"), calcul().calcule(listOf(gare, citadelle), velo))
        }
    }

    @Test
    fun `sans données, le trajet est impossible, et le dit`() {
        val enMer = Lieu(41.5, 7.5)
        val erreur = assertThrows(TrajetImpossible::class.java) {
            runBlocking { calcul().calcule(listOf(enMer, citadelle), Velo.ROUTE) }
        }
        assertEquals("datafile dalle-E7_N41.rd5 not found", erreur.message)
    }

    @Test
    fun `la sortie d'un giratoire se compte à partir de 1, même quand il se prend par la gauche`() {
        assertEquals(Consigne(4, Virage.GIRATOIRE, 2), consigne(rang = 4, commande = 13, sortie = 2))
        assertEquals(Consigne(4, Virage.GIRATOIRE, 2), consigne(rang = 4, commande = 14, sortie = -2))
    }

    @Test
    fun `plusieurs calculs en même temps ne se gênent pas`() = runTest {
        val calcul = calcul()
        val seul = calcul.calcule(listOf(gare, citadelle), Velo.ROUTE)
        val ensemble = List(6) { async { calcul.calcule(listOf(gare, citadelle), Velo.ROUTE) } }.awaitAll()
        ensemble.forEach { assertEquals(seul.points, it.points) }
    }

    @Test
    fun `annuler arrête le moteur, sans gêner le calcul suivant`() = runBlocking {
        val calcul = calcul()
        val trajet = listOf(gare, citadelle, gare, citadelle, gare, citadelle)
        calcul.calcule(trajet, Velo.ROUTE)
        repeat(20) { essai ->
            val enCours = launch { calcul.calcule(trajet, Velo.ROUTE) }
            delay(essai.milliseconds)
            enCours.cancelAndJoin()
            val moteurs = Thread.getAllStackTraces().values.count { pile -> pile.any { it.className == "btools.router.RoutingEngine" } }
            assertEquals("un moteur tourne encore", 0, moteurs)
        }
        assertEquals(ReponseBrouter("court-fastbike").metres, calcul.calcule(listOf(gare, citadelle), Velo.ROUTE).metres)
    }

    /**
     * Corte - Ajaccio, 80 km. Les données de toute la Corse pèsent 5 Mo : elles ne sont pas dans le dépôt.
     *
     *     python3 fabrique/decoupe_rd5.py E8_N41 E8_N42 E9_N41 E9_N42 E9_N43 --vers <dossier>
     *     VELOGO_CORSE=<dossier> ./gradlew :itineraire:test
     */
    @Test
    fun `de Corte à Ajaccio, le même trajet que brouter_de`() = runTest(timeout = 2.minutes) {
        val corse = System.getenv("VELOGO_CORSE")
        assumeTrue("VELOGO_CORSE ne dit pas où sont les données de la Corse", corse != null)
        val calcul = calcul(File(corse))
        lateinit var trajet: Trajet
        val duree = measureTimeMillis { trajet = calcul.calcule(listOf(corte, ajaccio), Velo.ROUTE) }
        compare(ReponseBrouter("long-fastbike"), trajet)

        val enCours = launch { calcul.calcule(listOf(corte, ajaccio), Velo.ROUTE) }
        val arret = measureTimeMillis {
            Thread.sleep(duree / 10)
            enCours.cancelAndJoin()
        }
        assertTrue("$arret ms pour arrêter un calcul de $duree ms", arret < duree / 2)
    }

    private fun compare(attendu: ReponseBrouter, trajet: Trajet) {
        assertEquals(attendu.metres, trajet.metres)
        assertEquals(attendu.montee, trajet.montee)
        assertEquals(attendu.points, trajet.points.map { it.lieu })
        assertEquals(attendu.altitudes, trajet.points.map { it.altitude })
        assertEquals(attendu.consignes.map { (rang, code, sortie) -> Consigne(rang, virages.getValue(code), abs(sortie)) }, trajet.consignes)
        assertEquals(attendu.metresParVoie, trajet.voies.groupingBy { it.attributs }.fold(0) { total, voie -> total + voie.metres })
        assertEquals("deux voies de suite ont les mêmes attributs", 0, trajet.voies.zipWithNext().count { (a, b) -> a.attributs == b.attributs })
    }

    /** Les codes que brouter.de écrit dans « voicehints ». */
    private val virages = mapOf(
        1 to Virage.TOUT_DROIT,
        2 to Virage.A_GAUCHE,
        3 to Virage.LEGEREMENT_A_GAUCHE,
        4 to Virage.FRANCHEMENT_A_GAUCHE,
        5 to Virage.A_DROITE,
        6 to Virage.LEGEREMENT_A_DROITE,
        7 to Virage.FRANCHEMENT_A_DROITE,
        8 to Virage.RESTER_A_GAUCHE,
        9 to Virage.RESTER_A_DROITE,
        13 to Virage.GIRATOIRE,
    )
}
