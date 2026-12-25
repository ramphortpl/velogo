package fr.velogo.mobile.ecrans

import androidx.annotation.RawRes
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.EntreBlocs
import fr.velogo.mobile.composants.Filet
import fr.velogo.mobile.composants.Ligne
import fr.velogo.mobile.composants.Page
import fr.velogo.mobile.composants.TitreDePartie
import fr.velogo.mobile.theme.Lettres

/** Ce que VeloGo emprunte à d'autres. Leurs licences demandent que leur texte accompagne l'appli. */
enum class Emprunt(val partie: String, val nom: String, val quoi: String, @RawRes val texte: Int) {
    BROUTER("Itinéraires", "BRouter", "Calcul des itinéraires, MIT", R.raw.licence_mit_brouter),
    KOTLIN("Logiciels", "Kotlin et ses bibliothèques", "Apache 2.0", R.raw.licence_apache),
    JETPACK("Logiciels", "Jetpack : Compose, Navigation", "Apache 2.0", R.raw.licence_apache),
    OKIO("Logiciels", "Okio", "Apache 2.0", R.raw.licence_apache),
    ARCHIVO("Lettres et icônes", "Archivo", "La police, OFL 1.1", R.raw.licence_ofl_archivo),
    MATERIAL_SYMBOLS("Lettres et icônes", "Material Symbols", "Les icônes, Apache 2.0", R.raw.licence_apache),
}

@Composable
fun EcranLicences(onRetour: () -> Unit, onEmprunt: (Emprunt) -> Unit) {
    Page("Sources et licences", onRetour) {
        Emprunt.entries.groupBy { it.partie }.entries.forEachIndexed { rang, (partie, emprunts) ->
            if (rang > 0) EntreBlocs()
            Bloc {
                TitreDePartie(partie)
                for (emprunt in emprunts) {
                    Filet()
                    Ligne(emprunt.nom, dessous = emprunt.quoi) { onEmprunt(emprunt) }
                }
            }
        }
    }
}

/** Le texte de la licence, tel quel, en anglais : c'est lui qui engage. */
@Composable
fun EcranTexteDeLicence(emprunt: Emprunt, onRetour: () -> Unit) {
    val ressources = LocalResources.current
    val texte = remember(emprunt) { ressources.openRawResource(emprunt.texte).use { it.readBytes().decodeToString() }.enParagraphes() }
    Page(emprunt.nom, onRetour) {
        Bloc(Modifier.padding(16.dp, 6.dp, 16.dp, 20.dp)) { Text(texte, style = Lettres.texte) }
    }
}

/** Ces textes sont coupés tous les 70 caractères : une ligne pleine continue sur la suivante, une ligne courte est un titre. */
private fun String.enParagraphes(): String {
    val lignes = trim().lines().map(String::trim)
    return lignes.withIndex().joinToString("") { (rang, ligne) ->
        val pleine = ligne.length > 55 && !ligne.startsWith("---")
        val suivante = lignes.getOrElse(rang + 1) { "" }
        if (pleine && suivante.isNotEmpty()) "$ligne " else "$ligne\n"
    }.trim()
}
