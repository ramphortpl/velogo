package fr.velogo.mobile.composants

import androidx.annotation.DrawableRes
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Une icône Material Symbols. [description] : ce que TalkBack en dit, ou null si le texte à côté suffit. */
@Composable
fun Icone(
    @DrawableRes dessin: Int,
    description: String?,
    modifier: Modifier = Modifier,
    taille: Dp = 24.dp,
    couleur: Color = LocalContentColor.current,
) {
    Icon(painterResource(dessin), description, modifier.size(taille), couleur)
}

/** Un bouton fait d'une seule icône, dans une zone de 48 dp. */
@Composable
fun BoutonIcone(@DrawableRes dessin: Int, description: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    IconButton(onClick, modifier.size(48.dp)) { Icone(dessin, description) }
}
