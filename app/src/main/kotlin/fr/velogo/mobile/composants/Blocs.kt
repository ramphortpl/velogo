package fr.velogo.mobile.composants

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Un bloc pleine largeur. Entre deux, [EntreBlocs]. */
@Composable
fun Bloc(modifier: Modifier = Modifier, contenu: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxWidth().background(VeloGo.couleurs.bloc).then(modifier), content = contenu)
}

/** Les 10 dp de fond qui séparent deux blocs. */
@Composable
fun EntreBlocs() = Spacer(Modifier.height(10.dp))

@Composable
fun Filet() = HorizontalDivider(color = VeloGo.couleurs.filet)

/** Le titre d'une partie, en haut de son bloc. */
@Composable
fun TitreDePartie(titre: String) {
    Text(titre, Modifier.padding(16.dp, 20.dp, 16.dp, 12.dp).semantics { heading() }, style = Lettres.titre2)
}

/** Une ligne d'une liste. Le chevron ne vient que si l'appui ouvre une autre page. */
@Composable
fun Ligne(
    nom: String,
    modifier: Modifier = Modifier,
    dessous: String? = null,
    @DrawableRes icone: Int? = null,
    valeur: String? = null,
    onClick: (() -> Unit)? = null,
) {
    val couleurs = VeloGo.couleurs
    val agrandi = LocalDensity.current.fontScale > TEXTES_AGRANDIS
    Row(
        modifier.fillMaxWidth()
            .then(if (onClick == null) Modifier else Modifier.clickable(onClick = onClick))
            .heightIn(min = 60.dp)
            .padding(start = 16.dp, top = 9.dp, end = if (onClick == null) 16.dp else 8.dp, bottom = 9.dp),
        Arrangement.spacedBy(14.dp),
        Alignment.CenterVertically,
    ) {
        if (icone != null) Icone(icone, null)
        Column(Modifier.weight(1f)) {
            Text(nom, style = Lettres.nom)
            if (dessous != null) Text(dessous, color = couleurs.texte2, style = Lettres.legende)
            if (valeur != null && agrandi) Text(valeur, color = couleurs.texte2, style = Lettres.semi)
        }
        if (valeur != null && !agrandi) Text(valeur, color = couleurs.texte2, style = Lettres.semi)
        if (onClick != null) Icone(R.drawable.ic_chevron_right, null, couleur = couleurs.texte2)
    }
}

/** Un chiffre et son unité, plus petite que lui, toujours sur la même ligne. */
@Composable
fun Chiffre(valeur: String, unite: String, lettres: TextStyle, tailleUnite: Int, modifier: Modifier = Modifier) {
    Text(
        buildAnnotatedString {
            append(valeur)
            withStyle(Lettres.unite(tailleUnite)) { append("\u00A0$unite") }
        },
        // Compose ne serre pas les lettres plus hautes que leur interligne : sans cela, un gros chiffre prendrait trop de place.
        modifier.layout { mesurable, contraintes ->
            val texte = mesurable.measure(contraintes)
            val hauteur = lettres.lineHeight.roundToPx()
            layout(texte.width, hauteur) { texte.place(0, (hauteur - texte.height) / 2) }
        },
        softWrap = false,
        style = lettres,
    )
}
