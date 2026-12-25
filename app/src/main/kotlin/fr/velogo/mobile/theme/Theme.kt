package fr.velogo.mobile.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.unit.dp

private val LocalCouleurs = staticCompositionLocalOf<Couleurs> { error("Il manque ThemeVeloGo") }

/** Le seul arrondi de l'appli : les boutons, les champs et ce qui flotte sur une carte. */
val Arrondi = RoundedCornerShape(8.dp)

/** Les couleurs du thème en cours : `VeloGo.couleurs.vif`. */
object VeloGo {
    val couleurs: Couleurs
        @Composable @ReadOnlyComposable
        get() = LocalCouleurs.current
}

/** Le thème de l'appli, clair ou sombre comme le téléphone. */
@Composable
fun ThemeVeloGo(sombre: Boolean = isSystemInDarkTheme(), contenu: @Composable () -> Unit) {
    val couleurs = if (sombre) CouleursSombres else CouleursClaires
    CompositionLocalProvider(LocalCouleurs provides couleurs) {
        MaterialTheme(colorScheme = pourMaterial(couleurs)) {
            CompositionLocalProvider(LocalContentColor provides couleurs.texte, LocalTextStyle provides Lettres.texte, content = contenu)
        }
    }
}

/** Les mêmes couleurs, sous les noms qu'attendent les feuilles, les fenêtres et les interrupteurs d'Android. */
private fun pourMaterial(c: Couleurs) = (if (c.sombre) darkColorScheme() else lightColorScheme()).copy(
    primary = c.vif,
    onPrimary = c.surVif,
    secondary = c.fonce,
    onSecondary = c.surFonce,
    background = c.fond,
    onBackground = c.texte,
    surface = c.bloc,
    onSurface = c.texte,
    surfaceVariant = c.doux,
    onSurfaceVariant = c.texte2,
    surfaceContainerLow = c.bloc,
    surfaceContainer = c.bloc,
    surfaceContainerHigh = c.bloc,
    outline = c.texte2,
    outlineVariant = c.filet,
    error = c.rouge,
    scrim = c.voile,
)
