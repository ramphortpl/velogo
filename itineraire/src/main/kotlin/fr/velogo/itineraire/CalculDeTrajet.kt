package fr.velogo.itineraire

import btools.mapaccess.OsmNode
import btools.router.LectureVeloGo
import btools.router.OsmNodeNamed
import btools.router.OsmPathElement
import btools.router.OsmTrack
import btools.router.RoutingContext
import btools.router.RoutingEngine
import fr.velogo.noyau.Lieu
import java.io.File
import kotlin.math.abs
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** À chaque vélo, ses routes : le profil de BRouter dit lesquelles. */
enum class Velo(internal val profil: String) {
    ROUTE("fastbike"),
    VTC("trekking"),
    VTT("mtb"),
}

/**
 * Calcule des trajets à vélo sur l'appareil, sans réseau.
 *
 * [donnees] est le dossier des carrés d'un degré (« dalle-E9_N42.rd5 ») ; [travail], un dossier où poser les profils de BRouter,
 * qui ne sait les lire que dans des fichiers.
 */
class CalculDeTrajet(private val donnees: File, private val travail: File) {
    private val profils by lazy { posePourBrouter() }

    /**
     * Le trajet qui passe par ces [etapes], dans l'ordre. Annuler l'appel arrête vraiment le moteur : la main n'est rendue qu'ensuite.
     *
     * @throws TrajetImpossible si aucune route ne relie les étapes, ou s'il manque des données
     */
    suspend fun calcule(etapes: List<Lieu>, velo: Velo): Trajet = withContext(Dispatchers.Default) {
        val reglages = RoutingContext().apply {
            localFunction = File(profils, "${velo.profil}.brf").path
            keyValues = mapOf("turnInstructionMode" to "2") // demande les consignes
        }
        val moteur = RoutingEngine(null, null, donnees, etapes.mapIndexed(::etape), reglages).apply { quite = true }
        val arret = launch(Dispatchers.Unconfined) {
            try {
                awaitCancellation()
            } finally {
                moteur.terminate()
            }
        }
        moteur.doRun(0)
        arret.cancel()
        ensureActive()
        moteur.errorMessage?.let { throw TrajetImpossible(it) }
        trajet(moteur.foundTrack)
    }

    private fun posePourBrouter(): File {
        val dossier = File(travail, "brouter").apply { mkdirs() }
        for (nom in Velo.entries.map { "${it.profil}.brf" } + "lookups.dat") {
            val contenu = checkNotNull(javaClass.getResourceAsStream("/fr/velogo/itineraire/profils/$nom")) { "$nom manque" }
                .use { it.readBytes() }
            val fichier = File(dossier, nom)
            if (!fichier.exists() || !fichier.readBytes().contentEquals(contenu)) fichier.writeBytes(contenu)
        }
        return dossier
    }
}

private fun etape(rang: Int, lieu: Lieu) =
    OsmNodeNamed(OsmNode(degres(lieu.longitude, 180), degres(lieu.latitude, 90))).apply { name = "etape$rang" }

/** BRouter compte en millionièmes de degré, depuis le pôle Sud et l'antiméridien. */
private fun degres(valeur: Double, origine: Int) = ((valeur + origine) * 1_000_000 + 0.5).toInt()

private fun trajet(trace: OsmTrack) = Trajet(
    metres = trace.distance,
    montee = trace.ascend,
    points = trace.nodes.map(::point),
    consignes = LectureVeloGo.consignes(trace).map { consigne(it.rang, it.commande, it.sortie) },
    voies = voies(trace),
)

private fun point(point: OsmPathElement) = Trajet.Point(
    lieu = Lieu((point.iLat - 90_000_000) / 1e6, (point.iLon - 180_000_000) / 1e6),
    altitude = point.elev.takeUnless { point.sElev == Short.MIN_VALUE },
)

/** BRouter compte en négatif les sorties d'un giratoire qui se prend par la gauche. */
internal fun consigne(rang: Int, commande: Int, sortie: Int) = Consigne(rang, virage(commande), abs(sortie))

/** Les codes sont ceux de btools.router.VoiceHint. */
private fun virage(commande: Int) = when (commande) {
    1 -> Virage.TOUT_DROIT
    2 -> Virage.A_GAUCHE
    3 -> Virage.LEGEREMENT_A_GAUCHE
    4 -> Virage.FRANCHEMENT_A_GAUCHE
    5 -> Virage.A_DROITE
    6 -> Virage.LEGEREMENT_A_DROITE
    7 -> Virage.FRANCHEMENT_A_DROITE
    8 -> Virage.RESTER_A_GAUCHE
    9 -> Virage.RESTER_A_DROITE
    10, 11, 15 -> Virage.DEMI_TOUR
    13, 14 -> Virage.GIRATOIRE
    17 -> Virage.SORTIR_A_GAUCHE
    18 -> Virage.SORTIR_A_DROITE
    else -> error("consigne inconnue de BRouter : $commande")
}

private fun voies(trace: OsmTrack): List<Voie> {
    val voies = mutableListOf<Voie>()
    for (point in trace.nodes) {
        val attributs = LectureVeloGo.voie(point) ?: continue
        val derniere = voies.lastOrNull()
        val metres = LectureVeloGo.metres(point)
        if (derniere?.attributs == attributs) {
            voies[voies.lastIndex] = derniere.copy(metres = derniere.metres + metres)
        } else {
            voies += Voie(metres, attributs)
        }
    }
    return voies
}
