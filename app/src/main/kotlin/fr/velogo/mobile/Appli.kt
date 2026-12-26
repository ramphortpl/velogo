package fr.velogo.mobile

import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.add
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.ui.NavDisplay
import fr.velogo.mobile.ecrans.EcranAccueil
import fr.velogo.mobile.ecrans.EcranItineraires
import fr.velogo.mobile.ecrans.EcranLicences
import fr.velogo.mobile.ecrans.EcranMoi
import fr.velogo.mobile.ecrans.EcranReglages
import fr.velogo.mobile.ecrans.EcranRouler
import fr.velogo.mobile.ecrans.EcranTexteDeLicence
import fr.velogo.mobile.essai.LiensDEssai
import fr.velogo.mobile.essai.pagesDEssai
import fr.velogo.mobile.navigation.Accueil
import fr.velogo.mobile.navigation.BarreDOnglets
import fr.velogo.mobile.navigation.ColonneDOnglets
import fr.velogo.mobile.navigation.HAUTEUR_DE_LA_BARRE
import fr.velogo.mobile.navigation.Itineraires
import fr.velogo.mobile.navigation.Licences
import fr.velogo.mobile.navigation.Moi
import fr.velogo.mobile.navigation.Navigateur
import fr.velogo.mobile.navigation.Onglet
import fr.velogo.mobile.navigation.Reglages
import fr.velogo.mobile.navigation.Rouler
import fr.velogo.mobile.navigation.TexteDeLicence
import fr.velogo.mobile.navigation.rememberNavigateur
import fr.velogo.mobile.theme.VeloGo
import java.time.LocalDate

/** À partir de cette largeur, en dp, les onglets passent à gauche, et l'appli tourne avec l'écran. */
const val GRAND_ECRAN = 600

/** Toute l'appli : les onglets, et la page ouverte. */
@Composable
fun Appli(aujourdhui: LocalDate = rememberAujourdhui()) {
    val navigateur = rememberNavigateur()
    val grand = LocalWindowInfo.current.containerDpSize.width >= GRAND_ECRAN.dp
    // Ce que la barre d'onglets couvre en bas : les pages n'ont plus à s'en écarter.
    val barre = WindowInsets.navigationBars.only(WindowInsetsSides.Bottom).add(WindowInsets(bottom = HAUTEUR_DE_LA_BARRE))
    Row(Modifier.fillMaxSize().background(VeloGo.couleurs.fond)) {
        if (grand) ColonneDOnglets(navigateur.onglet, navigateur::ouvre)
        Column(Modifier.weight(1f)) {
            NavDisplay(
                entries = navigateur.pages(pagesDeLAppli(navigateur, aujourdhui, grand)),
                modifier = Modifier.weight(1f).then(
                    if (grand) Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.End)) else Modifier.consumeWindowInsets(barre),
                ),
                onBack = navigateur::retour,
                transitionSpec = { slideInHorizontally { it / 4 } + fadeIn() togetherWith fadeOut() },
                popTransitionSpec = { fadeIn() togetherWith slideOutHorizontally { it / 4 } + fadeOut() },
            )
            if (!grand) BarreDOnglets(navigateur.onglet, navigateur::ouvre)
        }
    }
}

/** On change d'onglet d'un coup, sans animation. */
private val sansAnimation = NavDisplay.transitionSpec { EnterTransition.None togetherWith ExitTransition.None } +
    NavDisplay.popTransitionSpec { EnterTransition.None togetherWith ExitTransition.None }

@Composable
private fun pagesDeLAppli(navigateur: Navigateur, aujourdhui: LocalDate, grand: Boolean) = entryProvider<NavKey> {
    entry<Accueil>(metadata = sansAnimation) {
        // Sur un grand écran, le logo est déjà au-dessus des onglets.
        EcranAccueil(aujourdhui, avecLogo = !grand, onRouler = { navigateur.ouvre(Onglet.ROULER) })
    }
    entry<Itineraires>(metadata = sansAnimation) { EcranItineraires() }
    entry<Rouler>(metadata = sansAnimation) { EcranRouler() }
    entry<Moi>(metadata = sansAnimation) { EcranMoi(aujourdhui, onReglages = { navigateur.ouvre(Reglages) }) }
    entry<Reglages> {
        EcranReglages(versionInstallee(), navigateur::retour, onLicences = { navigateur.ouvre(Licences) }, essai = { LiensDEssai(navigateur::ouvre) })
    }
    entry<Licences> { EcranLicences(navigateur::retour, onEmprunt = { navigateur.ouvre(TexteDeLicence(it)) }) }
    entry<TexteDeLicence> { EcranTexteDeLicence(it.emprunt, navigateur::retour) }
    pagesDEssai(navigateur)
}

/** Le jour qu'il est, relu à chaque retour dans l'appli : elle a pu rester ouverte jusqu'au lendemain. */
@Composable
private fun rememberAujourdhui(): LocalDate {
    var jour by remember { mutableStateOf(LocalDate.now()) }
    LifecycleResumeEffect(Unit) {
        jour = LocalDate.now()
        onPauseOrDispose {}
    }
    return jour
}

@Composable
private fun versionInstallee(): String = with(LocalContext.current) { packageManager.getPackageInfo(packageName, 0).versionName.orEmpty() }
