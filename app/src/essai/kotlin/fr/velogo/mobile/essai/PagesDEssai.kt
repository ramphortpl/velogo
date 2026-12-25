package fr.velogo.mobile.essai

import androidx.compose.runtime.Composable
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.EntreBlocs
import fr.velogo.mobile.composants.Filet
import fr.velogo.mobile.composants.Ligne
import fr.velogo.mobile.composants.TitreDePartie
import fr.velogo.mobile.navigation.Navigateur
import kotlinx.serialization.Serializable

@Serializable data object Composants : NavKey

@Serializable data object EssaisTechniques : NavKey

/** Ce que « VeloGo essai » ajoute dans les réglages. */
@Composable
fun LiensDEssai(ouvre: (NavKey) -> Unit) {
    EntreBlocs()
    Bloc {
        TitreDePartie("Seulement dans VeloGo essai")
        Filet()
        Ligne("Composants", dessous = "Tout ce qui sert à construire un écran") { ouvre(Composants) }
        Filet()
        Ligne("Essais techniques", dessous = "Un itinéraire et une carte, sans réseau") { ouvre(EssaisTechniques) }
    }
}

fun EntryProviderScope<NavKey>.pagesDEssai(navigateur: Navigateur) {
    entry<Composants> { EcranComposants(navigateur::retour) }
    entry<EssaisTechniques> {
        val modele = viewModel { EssaisTechniquesModele(checkNotNull(get(androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.APPLICATION_KEY))) }
        EcranEssaisTechniques(modele.resultats, modele::lance, navigateur::retour)
    }
}
