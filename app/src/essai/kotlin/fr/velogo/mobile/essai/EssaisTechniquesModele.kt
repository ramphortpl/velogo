package fr.velogo.mobile.essai

import android.app.Application
import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import fr.velogo.itineraire.CalculDeTrajet
import fr.velogo.itineraire.TrajetImpossible
import fr.velogo.itineraire.Velo
import fr.velogo.noyau.Lieu
import fr.velogo.noyau.carte.CarteHorsLigne
import java.io.File
import kotlin.time.Duration
import kotlin.time.measureTimedValue
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okio.FileSystem
import okio.Path.Companion.toOkioPath
import okio.SYSTEM

/** Ce que donne un essai. */
sealed interface Resultat {
    data object EnAttente : Resultat

    data object EnCours : Resultat

    data class Trajet(val metres: Int, val duree: Duration) : Resultat

    /** [trouvees] : les rues qu'on cherchait, et si la carte les a. */
    data class Rues(val nombre: Int, val trouvees: Map<String, Boolean>) : Resultat

    data class Echec(val raison: String) : Resultat
}

data class Resultats(
    val court: Resultat = Resultat.EnAttente,
    val long: Resultat = Resultat.EnAttente,
    val carte: Resultat = Resultat.EnAttente,
) {
    val enCours get() = Resultat.EnCours in listOf(court, long, carte)
}

/**
 * Les deux parties les plus risquées de VeloGo, éprouvées sur l'appareil avant d'en dépendre : calculer un itinéraire et lire une
 * carte, sans réseau. La page et ce fichier disparaissent au jalon 7.
 */
class EssaisTechniquesModele(application: Application) : AndroidViewModel(application) {
    var resultats by mutableStateOf(Resultats())
        private set

    private val travail = File(application.cacheDir, "essais")

    /** Les 5 Mo de la Corse arrivent par câble : voir fabrique/README.md. */
    private val corse = application.getExternalFilesDir("corse")

    fun lance() {
        if (resultats.enCours) return
        viewModelScope.launch {
            resultats = Resultats(court = Resultat.EnCours, long = Resultat.EnCours, carte = Resultat.EnCours)
            resultats = resultats.copy(court = trajet(CORTE, posePourLire("dalle-E9_N42.rd5").parentFile))
            resultats = resultats.copy(long = trajet(CORTE_AJACCIO, corse))
            resultats = resultats.copy(carte = rues())
        }
    }

    private suspend fun trajet(etapes: List<Lieu>, donnees: File?): Resultat {
        if (donnees?.listFiles().isNullOrEmpty()) return Resultat.Echec("Les données de la Corse ne sont pas sur ce téléphone.")
        return try {
            val (trajet, duree) = measureTimedValue { CalculDeTrajet(donnees, travail).calcule(etapes, Velo.ROUTE) }
            Resultat.Trajet(trajet.metres, duree)
        } catch (erreur: TrajetImpossible) {
            Log.w("VeloGo", "Trajet impossible", erreur)
            Resultat.Echec("Aucun trajet. Il manque peut-être un morceau de la Corse.")
        }
    }

    private suspend fun rues(): Resultat {
        val fichier = posePourLire("corte.pmtiles")
        val noms = withContext(Dispatchers.IO) {
            FileSystem.SYSTEM.openReadOnly(fichier.toOkioPath()).use { CarteHorsLigne(it).nomsDesRues(Lieu(42.33, 9.12), Lieu(42.27, 9.18)) }
        }
        return Resultat.Rues(noms.size, RUES.associateWith { it in noms })
    }

    /** BRouter et le lecteur de cartes lisent des fichiers, pas l'intérieur de l'appli. */
    private suspend fun posePourLire(nom: String): File = withContext(Dispatchers.IO) {
        File(travail, "corte/$nom").apply {
            parentFile?.mkdirs()
            getApplication<Application>().assets.open(nom).use { source -> outputStream().use(source::copyTo) }
        }
    }

    companion object {
        /** De la gare à la citadelle. */
        private val CORTE = listOf(Lieu(42.3010, 9.1584), Lieu(42.3049, 9.1490))
        private val CORTE_AJACCIO = listOf(Lieu(42.3063, 9.1490), Lieu(41.9192, 8.7369))
        val RUES = listOf("Avenue du 9 Septembre", "Route de Baliri", "Place d'Armes")
    }
}
