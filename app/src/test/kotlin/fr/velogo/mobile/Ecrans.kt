package fr.velogo.mobile

import android.app.Application
import android.content.pm.ActivityInfo
import androidx.activity.ComponentActivity
import androidx.test.core.app.ApplicationProvider
import org.junit.rules.ExternalResource
import org.robolectric.Shadows.shadowOf

/** Le Xiaomi Mi 9 Lite : 1080 × 2340 points. */
const val MI_9_LITE = "w393dp-h851dp-440dpi"

/** La tablette des maquettes : 1280 × 800 dp, en paysage. */
const val TABLETTE = "w1280dp-h800dp-land-mdpi"

/** Une activité vide, où un test pose ce qu'il veut voir. Elle n'est pas dans l'appli : il faut la déclarer avant de l'ouvrir. */
class ActiviteVide : ExternalResource() {
    public override fun before() {
        val appli = ApplicationProvider.getApplicationContext<Application>()
        shadowOf(appli.packageManager).addOrUpdateActivity(
            ActivityInfo().apply {
                packageName = appli.packageName
                name = ComponentActivity::class.java.name
                theme = R.style.VeloGo
            },
        )
    }
}
