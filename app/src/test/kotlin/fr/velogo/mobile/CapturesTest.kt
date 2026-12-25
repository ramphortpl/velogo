package fr.velogo.mobile

import android.app.Application
import android.content.pm.ActivityInfo
import androidx.activity.ComponentActivity
import androidx.compose.ui.test.DeviceConfigurationOverride
import androidx.compose.ui.test.WindowInsets
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.core.graphics.Insets
import androidx.core.view.WindowInsetsCompat
import androidx.test.core.app.ApplicationProvider
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.RoborazziOptions
import com.github.takahirom.roborazzi.captureScreenRoboImage
import fr.velogo.mobile.theme.ThemeVeloGo
import java.time.LocalDate
import kotlin.math.roundToInt
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf

/**
 * Chaque écran en image, dans docs/captures. GitHub les refait et les compare. Un écran change exprès :
 * `./gradlew recordRoborazziGithubEssai`, puis regarder les nouvelles images.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
class CapturesTest(private val nom: String, private val vue: Vue) {
    enum class Vue(val ecran: String, val textes: Float = 1f) {
        CLAIR("w393dp-h851dp-xhdpi"), // le Mi 9 Lite
        SOMBRE("w393dp-h851dp-night-xhdpi"),
        TEXTES_200("w393dp-h851dp-xhdpi", textes = 2f),
        TABLETTE("w1280dp-h800dp-land-mdpi"),
        TABLETTE_SOMBRE("w1280dp-h800dp-land-night-mdpi"),
    }

    @get:Rule(order = 0)
    val reglages = object : ExternalResource() {
        override fun before() {
            RuntimeEnvironment.setQualifiers("+${vue.ecran}")
            // La page des composants est photographiée d'un coup, sur un écran très long.
            if (nom == "composants") RuntimeEnvironment.setQualifiers("+h${if (vue.textes > 1) 6400 else 3900}dp")
            RuntimeEnvironment.setFontScale(vue.textes)
            // Une activité vide, pour ces images seulement : elle n'est pas dans l'appli.
            val appli = ApplicationProvider.getApplicationContext<Application>()
            with(shadowOf(appli.packageManager)) {
                addOrUpdateActivity(
                    ActivityInfo().apply {
                        packageName = appli.packageName
                        name = ComponentActivity::class.java.name
                        theme = R.style.VeloGo
                    },
                )
                getInternalMutablePackageInfo(appli.packageName).versionName = "0.0.0" // le vrai numéro change à chaque envoi
            }
        }
    }

    @get:Rule(order = 1)
    val ecran = createAndroidComposeRule<ComponentActivity>()

    @OptIn(ExperimentalRoborazziApi::class)
    @Test
    fun capture() {
        val points = ecran.activity.resources.displayMetrics.density
        // Ce que le système occupe sur les maquettes : l'heure en haut, la barre de gestes en bas.
        val marges = WindowInsetsCompat.Builder()
            .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, (40 * points).roundToInt(), 0, 0))
            .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, (21 * points).roundToInt()))
            .build()
        ecran.setContent {
            DeviceConfigurationOverride(DeviceConfigurationOverride.WindowInsets(marges)) {
                ThemeVeloGo { Appli(aujourdhui = LocalDate.of(2026, 12, 24)) }
            }
        }
        ECRANS.getValue(nom)()
        ecran.waitForIdle()
        captureScreenRoboImage(
            "../docs/captures/${vue.name.lowercase().replace('_', '-')}/$nom.png",
            roborazziOptions = RoborazziOptions(compareOptions = RoborazziOptions.CompareOptions(changeThreshold = .001f)),
        )
    }

    private fun touche(texte: String) = ecran.onNodeWithText(texte).performClick()

    private fun ouvreReglages(ligne: String? = null) {
        touche("Moi")
        ecran.onNodeWithContentDescription("Réglages").performClick()
        if (ligne != null) touche(ligne)
    }

    companion object {
        /** Chaque écran, et comment on y va depuis l'accueil. */
        private val ECRANS = mapOf<String, CapturesTest.() -> Unit>(
            "accueil" to {},
            "itineraires" to { touche("Itinéraires") },
            "rouler" to { ecran.onAllNodes(hasText("Rouler"))[1].performClick() },
            "moi" to { touche("Moi") },
            "reglages" to { ouvreReglages() },
            "licences" to { ouvreReglages("Sources et licences") },
            "licence" to {
                ouvreReglages("Sources et licences")
                ecran.onNodeWithText("Archivo").performScrollTo().performClick()
            },
            "essais-techniques" to { ouvreReglages("Essais techniques") },
            "composants" to { ouvreReglages("Composants") },
            "feuille" to {
                ouvreReglages("Composants")
                ecran.onNodeWithText("Vélo : VTC · Gravel").performScrollTo().performClick()
            },
            "fenetre" to {
                ouvreReglages("Composants")
                ecran.onNodeWithText("Ouvrir une fenêtre").performScrollTo().performClick()
            },
        )

        private val SUR_TABLETTE = setOf("accueil", "itineraires", "rouler", "moi", "reglages", "feuille")

        @JvmStatic
        @Parameters(name = "{0}, {1}")
        fun images() = Vue.entries.flatMap { vue ->
            ECRANS.keys.filter { !vue.name.startsWith("TABLETTE") || it in SUR_TABLETTE }.map { arrayOf<Any>(it, vue) }
        }
    }
}
