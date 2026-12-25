package fr.velogo.mobile.composants

import androidx.annotation.DrawableRes
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.theme.Arrondi
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** « Démarrer », et lui seul. */
@Composable
fun GrandBouton(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier, actif: Boolean = true) =
    Bouton(texte, onClick, modifier, 78.dp, Lettres.demarrer, VeloGo.couleurs.vif, VeloGo.couleurs.surVif, actif)

/** L'action de l'écran : une seule par écran. Éteint, l'écran dit à côté ce qui manque. */
@Composable
fun BoutonPrincipal(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier, actif: Boolean = true) =
    Bouton(texte, onClick, modifier, 58.dp, Lettres.bouton, VeloGo.couleurs.vif, VeloGo.couleurs.surVif, actif)

@Composable
fun BoutonSecond(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier, @DrawableRes icone: Int? = null) =
    Bouton(texte, onClick, modifier, 52.dp, Lettres.boutonSecond, VeloGo.couleurs.fonce, VeloGo.couleurs.surFonce, icone = icone)

/** Le bouton qui efface : fond doux, texte rouge. */
@Composable
fun BoutonQuiEfface(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier, @DrawableRes icone: Int? = null) =
    Bouton(texte, onClick, modifier, 52.dp, Lettres.boutonSecond, VeloGo.couleurs.doux, VeloGo.couleurs.rouge, icone = icone)

/** Sans fond, pour ce qui compte moins. */
@Composable
fun BoutonSimple(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier) =
    Bouton(texte, onClick, modifier, 52.dp, Lettres.boutonSecond, Color.Transparent, VeloGo.couleurs.texte)

/** Une icône seule, à côté du bouton principal. */
@Composable
fun BoutonCarre(@DrawableRes dessin: Int, description: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    IconButton(
        onClick,
        modifier.size(58.dp),
        colors = IconButtonDefaults.iconButtonColors(containerColor = VeloGo.couleurs.doux, contentColor = VeloGo.couleurs.texte),
        shape = Arrondi,
    ) { Icone(dessin, description, taille = 27.dp) }
}

/** Une action écrite dans la page, soulignée. */
@Composable
fun Lien(texte: String, onClick: () -> Unit, modifier: Modifier = Modifier) = Bouton(
    texte,
    onClick,
    modifier,
    48.dp,
    Lettres.gras.copy(textDecoration = TextDecoration.Underline),
    Color.Transparent,
    VeloGo.couleurs.texte,
    marges = PaddingValues(horizontal = 0.dp),
)

@Composable
private fun Bouton(
    texte: String,
    onClick: () -> Unit,
    modifier: Modifier,
    hauteur: Dp,
    lettres: TextStyle,
    fond: Color,
    encre: Color,
    actif: Boolean = true,
    @DrawableRes icone: Int? = null,
    marges: PaddingValues = PaddingValues(horizontal = 16.dp, vertical = 9.dp),
) {
    val couleurs = VeloGo.couleurs
    Button(
        onClick,
        modifier.heightIn(min = hauteur),
        enabled = actif,
        shape = Arrondi,
        colors = ButtonDefaults.buttonColors(fond, encre, disabledContainerColor = couleurs.filet, disabledContentColor = couleurs.texte2),
        elevation = null,
        contentPadding = marges,
    ) {
        if (icone != null) {
            Icone(icone, null)
            Spacer(Modifier.width(8.dp))
        }
        Text(texte, style = lettres, textAlign = TextAlign.Center)
    }
}
