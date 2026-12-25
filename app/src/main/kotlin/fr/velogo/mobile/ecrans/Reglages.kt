package fr.velogo.mobile.ecrans

import androidx.compose.runtime.Composable
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.Filet
import fr.velogo.mobile.composants.Ligne
import fr.velogo.mobile.composants.Page

/** Derrière la roue dentée de « Moi ». Le premier réglage arrive au jalon 3. [essai] : ce que « VeloGo essai » y ajoute. */
@Composable
fun EcranReglages(version: String, onRetour: () -> Unit, onLicences: () -> Unit, essai: @Composable () -> Unit = {}) {
    Page("Réglages", onRetour) {
        Bloc {
            Ligne("Version $version")
            Filet()
            Ligne("Sources et licences", onClick = onLicences)
        }
        essai()
    }
}
