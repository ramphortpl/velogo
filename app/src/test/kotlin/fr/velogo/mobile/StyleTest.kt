package fr.velogo.mobile

import android.content.Context
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.createFontFamilyResolver
import androidx.test.core.app.ApplicationProvider
import fr.velogo.mobile.theme.Couleurs
import fr.velogo.mobile.theme.CouleursClaires
import fr.velogo.mobile.theme.CouleursSombres
import fr.velogo.mobile.theme.Lettres
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Le style est figé : l'appli a les couleurs des maquettes, et leur police. */
@RunWith(RobolectricTestRunner::class)
class StyleTest {
    private val feuille = File("../docs/maquettes/sources/outils/style.css").readText()

    /** Les couleurs d'un thème, telles que les maquettes les écrivent. */
    private fun maquettes(theme: String): Map<String, Color> {
        val bloc = checkNotNull(Regex("""\[data-theme='$theme'] \{([^}]*)\}""").find(feuille)).groupValues[1]
        return Regex("""--([\w-]+): (#\w{6}|rgba\([^)]*\));""").findAll(bloc).associate { (nom, valeur) -> nom to couleur(valeur) }
    }

    private operator fun MatchResult.component1() = groupValues[1]
    private operator fun MatchResult.component2() = groupValues[2]

    private fun couleur(texte: String): Color {
        if (texte.startsWith("#")) return Color(0xFF000000 or texte.drop(1).toLong(16))
        val (rouge, vert, bleu, opacite) = texte.removePrefix("rgba(").removeSuffix(")").split(", ").map(String::toFloat)
        return Color(rouge / 255, vert / 255, bleu / 255, opacite)
    }

    private fun compare(theme: String, c: Couleurs) {
        val appli = mapOf(
            "fond" to c.fond, "bloc" to c.bloc, "pose" to c.pose, "doux" to c.doux, "texte" to c.texte, "texte2" to c.texte2,
            "filet" to c.filet, "vif" to c.vif, "sur-vif" to c.surVif, "fonce" to c.fonce, "sur-fonce" to c.surFonce, "rose" to c.rose,
            "terminer" to c.terminer, "bleu" to c.bleu, "fait" to c.fait, "jaune" to c.jaune, "ambre" to c.ambre,
            "ambre-texte" to c.ambreTexte, "rouge" to c.rouge, "nord" to c.nord, "vert-texte" to c.vertTexte, "bref-lien" to c.brefLien,
            "voile" to c.voile, "ciel" to c.ciel, "sur-ciel" to c.surCiel, "mont1" to c.montagnes[0], "mont2" to c.montagnes[1],
            "mont3" to c.montagnes[2], "mont4" to c.montagnes[3],
        )
        val attendues = maquettes(theme)
        for ((nom, couleur) in appli) assertEquals("$nom, thème $theme", attendues.getValue(nom), couleur)
    }

    @Test
    fun `les couleurs du thème clair sont celles des maquettes`() = compare("clair", CouleursClaires)

    @Test
    fun `les couleurs du thème sombre sont celles des maquettes`() = compare("sombre", CouleursSombres)

    /** Les largeurs viennent d'un navigateur, qui a lu le même fichier de police : une autre police, ou une autre graisse, donne autre chose. */
    @Test
    fun `les textes et les chiffres sont en Archivo, à la bonne graisse et à la bonne largeur`() {
        assertEquals(15475f, largeur(Lettres.titre), 2f)
        assertEquals(13837f, largeur(Lettres.titre2), 2f)
        assertEquals(13208f, largeur(Lettres.nom), 2f)
        assertEquals(12423f, largeur(Lettres.texte), 2f)
        assertEquals(11260f, largeur(Lettres.onglet), 2f)
    }

    private fun largeur(style: TextStyle): Float {
        val contexte = ApplicationProvider.getApplicationContext<Context>()
        val police = createFontFamilyResolver(contexte).resolve(style.fontFamily, checkNotNull(style.fontWeight)).value as Typeface
        return Paint().apply { typeface = police; textSize = 1000f; fontFeatureSettings = "kern 0" }.measureText("Hambourgeois 0123456789")
    }
}
