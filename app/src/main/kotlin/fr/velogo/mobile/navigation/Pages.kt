package fr.velogo.mobile.navigation

import androidx.navigation3.runtime.NavKey
import fr.velogo.mobile.ecrans.Emprunt
import kotlinx.serialization.Serializable

/** Les pages de l'appli. Android les retient par leur nom : il peut fermer VeloGo et la rouvrir au même endroit. */
@Serializable data object Accueil : NavKey

@Serializable data object Itineraires : NavKey

@Serializable data object Rouler : NavKey

@Serializable data object Moi : NavKey

@Serializable data object Reglages : NavKey

@Serializable data object Licences : NavKey

@Serializable data class TexteDeLicence(val emprunt: Emprunt) : NavKey
