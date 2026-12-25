package fr.velogo.mobile

import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.unit.width
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** L'appli entière, comme on s'en sert : on touche, on revient. */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = MI_9_LITE)
class OngletsTest {
    @get:Rule
    val appli = createAndroidComposeRule<ActivitePrincipale>()

    private val estUnOnglet = SemanticsMatcher("est un onglet") { it.config.getOrNull(SemanticsProperties.Role) == Role.Tab }

    private fun onglets() = appli.onAllNodes(estUnOnglet)
    private fun onglet(nom: String) = appli.onNode(estUnOnglet and hasText(nom))
    private fun touche(nom: String) = appli.onNodeWithText(nom).performClick()
    private fun retour() = appli.runOnIdle { appli.activity.onBackPressedDispatcher.onBackPressed() }

    @Test
    fun `quatre onglets, dans l'ordre, et « Accueil » ouvert`() {
        val noms = onglets().fetchSemanticsNodes().map { it.config[SemanticsProperties.Text].single().text }
        assertEquals(listOf("Accueil", "Itinéraires", "Rouler", "Moi"), noms)
        onglet("Accueil").assertIsSelected()
    }

    @Test
    fun `chaque onglet ouvre son écran`() {
        for ((nom, texte) in mapOf(
            "Itinéraires" to "Aucun itinéraire enregistré",
            "Rouler" to "L'enregistrement arrive au jalon 3.",
            "Moi" to "Tes kilomètres, tes records et tes segments viendront avec ta première sortie.",
            "Accueil" to "Aucune sortie pour l'instant",
        )) {
            onglet(nom).performClick().assertIsSelected()
            appli.onNodeWithText(texte).assertExists()
        }
    }

    @Test
    fun `« Rouler », sur l'accueil, ouvre l'onglet`() {
        appli.onNode(hasText("Rouler") and hasClickAction() and !estUnOnglet).performClick()
        onglet("Rouler").assertIsSelected()
        appli.onNodeWithText("Démarrer").assertIsNotEnabled()
    }

    @Test
    fun `le retour ramène à l'accueil, puis quitte l'appli`() {
        onglet("Moi").performClick()
        retour()
        onglet("Accueil").assertIsSelected()
        // Plus rien à refermer : VeloGo laisse Android recevoir le geste, et la ranger.
        appli.runOnIdle { assertFalse(appli.activity.onBackPressedDispatcher.hasEnabledCallbacks()) }
    }

    @Test
    fun `un onglet garde sa page ouverte, et le toucher deux fois la referme`() {
        onglet("Moi").performClick()
        appli.onNodeWithContentDescription("Réglages").performClick()
        touche("Sources et licences")
        onglet("Accueil").performClick()
        onglet("Moi").performClick()
        appli.onNodeWithText("Archivo").assertExists()
        onglet("Moi").performClick()
        appli.onNodeWithText("Archivo").assertDoesNotExist()
        appli.onNodeWithText("En ${java.time.LocalDate.now().year}").assertExists()
    }

    @Test
    fun `les licences de la police et des icônes sont dans l'appli`() {
        onglet("Moi").performClick()
        appli.onNodeWithContentDescription("Réglages").performClick()
        touche("Sources et licences")
        touche("Archivo")
        appli.onNodeWithText("SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n", substring = true).assertExists()
        appli.onNodeWithContentDescription("Retour").performClick()
        touche("Material Symbols")
        appli.onNodeWithText("Version 2.0, January 2004", substring = true).assertExists()
    }

    @Test
    fun `sur un téléphone, les onglets sont en bas, et « Rouler » a la même taille que les autres`() {
        onglets().assertCountEquals(4)
        val ecran = appli.onRoot().getUnclippedBoundsInRoot()
        for (nom in listOf("Accueil", "Itinéraires", "Rouler", "Moi")) {
            val place = onglet(nom).getUnclippedBoundsInRoot()
            assertEquals(64f, place.height.value, 0.5f)
            assertEquals(ecran.width.value / 4, place.width.value, 0.5f)
            assertEquals(ecran.bottom.value, place.bottom.value, 1f)
        }
    }

    @Test
    @Config(qualifiers = TABLETTE)
    fun `sur une tablette, les onglets sont à gauche`() {
        for (nom in listOf("Accueil", "Itinéraires", "Rouler", "Moi")) {
            val place = onglet(nom).getUnclippedBoundsInRoot()
            assertEquals(0.dp, place.left)
            assertEquals(92f, place.width.value, 0.5f)
        }
    }
}
