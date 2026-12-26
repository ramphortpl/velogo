package fr.velogo.mobile.theme

import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import fr.velogo.mobile.R

/** Archivo, réglée à cette largeur (100 : normale), dans les graisses dont l'appli se sert. */
@OptIn(ExperimentalTextApi::class)
private fun archivo(largeur: Float) = FontFamily(
    listOf(400, 500, 600, 700, 800).map { graisse ->
        Font(
            R.font.archivo,
            FontWeight(graisse),
            variationSettings = FontVariation.Settings(FontVariation.weight(graisse), FontVariation.width(largeur)),
        )
    },
)

private val normale = archivo(100f)
private val elargie = archivo(112.5f)
private val etroite = archivo(87.5f)

private fun lettre(graisse: Int, taille: Int, ligne: Int, police: FontFamily = normale, espace: Double = 0.0, chassesFixes: Boolean = false) =
    TextStyle(
        fontFamily = police,
        fontWeight = FontWeight(graisse),
        fontSize = taille.sp,
        lineHeight = ligne.sp,
        letterSpacing = espace.em,
        fontFeatureSettings = if (chassesFixes) "tnum" else null,
        platformStyle = PlatformTextStyle(includeFontPadding = false),
        lineHeightStyle = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None),
    )

/** Un gros chiffre, et l'unité qui le suit : toujours en largeur normale, et plus petite que lui. */
class LettresDeChiffre(val valeur: TextStyle, tailleUnite: Int) {
    val unite = lettre(700, tailleUnite, tailleUnite).toSpanStyle()
}

/** Les lettres de docs/STYLE.md, par leur usage. */
object Lettres {
    /** Le chiffre dominant d'un écran : la semaine, l'année. */
    val chiffreEcran = LettresDeChiffre(lettre(800, 64, 66, elargie, espace = -.03), tailleUnite = 20)
    val chiffrePanneau = LettresDeChiffre(lettre(800, 50, 54, elargie, espace = -.03), tailleUnite = 18)
    val chiffreCarte = LettresDeChiffre(lettre(800, 42, 44, elargie, espace = -.02), tailleUnite = 17)
    val chiffreDetail = lettre(700, 23, 28, chassesFixes = true)
    val chiffre = lettre(700, 19, 24, chassesFixes = true)

    val titre = lettre(800, 28, 34, elargie)
    val titreRetour = lettre(800, 24, 30, elargie)
    val titreSortie = lettre(800, 27, 33)
    val titre2 = lettre(800, 21, 26)

    val nom = lettre(700, 16, 21)
    val texte = lettre(400, 15, 21)
    val texteFeuille = lettre(400, 16, 23)
    val texteMoyen = lettre(500, 15, 21)
    val semi = lettre(600, 15, 20)
    val gras = lettre(700, 15, 20)
    val legende = lettre(400, 14, 19)
    val libelle = lettre(500, 13, 17)
    val valeur = lettre(600, 17, 23)

    val demarrer = lettre(800, 30, 36, elargie)
    val bouton = lettre(800, 19, 24)
    val boutonSecond = lettre(700, 16, 21)

    val onglet = lettre(500, 12, 15, etroite)
    val ongletCote = lettre(500, 13, 16, etroite)
}
