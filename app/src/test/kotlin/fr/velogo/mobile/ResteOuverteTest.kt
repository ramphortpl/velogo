package fr.velogo.mobile

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.platform.WindowInfo
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.theme.ThemeVeloGo
import java.time.LocalDate
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Ce qui change pendant que l'appli reste ouverte. Navigation garde les pages déjà ouvertes : elles doivent suivre quand même. */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = MI_9_LITE)
class ResteOuverteTest {
    @get:Rule(order = 0)
    val activite = ActiviteVide()

    @get:Rule(order = 1)
    val ecran = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun `ouverte jusqu'au 1er janvier, l'appli change d'année`() {
        var jour by mutableStateOf(LocalDate.of(2026, 12, 31))
        ecran.setContent { ThemeVeloGo { Appli(jour) } }
        ecran.onNodeWithText("Moi").performClick()
        ecran.onNodeWithText("En 2026").assertExists()
        jour = LocalDate.of(2027, 1, 1)
        ecran.onNodeWithText("En 2027").assertExists()
    }

    @Test
    fun `le logo n'est qu'une fois à l'écran, même quand le téléphone se déplie`() {
        var taille by mutableStateOf(DpSize.Zero)
        ecran.setContent {
            val fenetre = object : WindowInfo by LocalWindowInfo.current {
                override val containerDpSize get() = taille
            }
            CompositionLocalProvider(LocalWindowInfo provides fenetre) { ThemeVeloGo { Appli(LocalDate.of(2026, 12, 24)) } }
        }
        for (largeur in listOf(393.dp, 840.dp, 393.dp)) {
            taille = DpSize(largeur, 851.dp)
            ecran.onAllNodesWithContentDescription("VeloGo").assertCountEquals(1)
        }
    }
}
