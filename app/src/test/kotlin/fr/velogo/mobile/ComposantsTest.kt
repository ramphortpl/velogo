package fr.velogo.mobile

import androidx.activity.ComponentActivity
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import fr.velogo.mobile.composants.Champ
import fr.velogo.mobile.composants.Fenetre
import fr.velogo.mobile.composants.Feuille
import fr.velogo.mobile.composants.OptionDeFeuille
import fr.velogo.mobile.theme.ThemeVeloGo
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Ce que docs/STYLE.md demande aux composants, et qu'une capture ne montre pas. */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = MI_9_LITE)
class ComposantsTest {
    @get:Rule(order = 0)
    val activite = ActiviteVide()

    @get:Rule(order = 1)
    val ecran = createAndroidComposeRule<ComponentActivity>()

    private fun montre(contenu: @Composable () -> Unit) = ecran.setContent { ThemeVeloGo { contenu() } }

    private fun place(texte: String) = ecran.onNodeWithText(texte).getUnclippedBoundsInRoot()

    @Test
    fun `dans une fenêtre, l'action proposée est à droite`() {
        montre { Fenetre("Supprimer ce segment ?", "Tes sorties restent.", refuser = "Garder", accepter = "Supprimer", {}, {}) }
        assertEquals(place("Garder").top, place("Supprimer").top)
        assertTrue(place("Garder").right <= place("Supprimer").left)
    }

    @Test
    fun `quand les deux actions ne tiennent pas côte à côte, celle qui est proposée est en bas`() {
        val refus = "Guidage sans enregistrement"
        montre { Fenetre("Enregistrer aussi la sortie ?", "Le guidage s'arrêtera.", refus, accepter = "Enregistrer", {}, {}) }
        assertTrue(place(refus).bottom <= place("Enregistrer").top)
    }

    /** Une description passerait, pour TalkBack, avant ce qui est écrit dans le champ. */
    @Test
    fun `un champ donne son étiquette et ce qu'on y a écrit, sans description`() {
        montre { Champ("Titre", rememberTextFieldState("Dimanche 9 h")) }
        ecran.onNode(hasText("Titre") and hasText("Dimanche 9 h"))
            .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.ContentDescription))
    }

    @Test
    fun `une feuille plus haute que l'écran défile`() {
        montre { Feuille({}) { for (rang in 1..30) OptionDeFeuille("Itinéraire $rang", rang == 1, {}) } }
        ecran.onNodeWithText("Itinéraire 30").performScrollTo().assertIsDisplayed()
    }
}
