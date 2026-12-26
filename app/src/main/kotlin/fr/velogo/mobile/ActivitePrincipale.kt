package fr.velogo.mobile

import android.annotation.SuppressLint
import android.content.pm.ActivityInfo
import android.content.res.Configuration
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import fr.velogo.mobile.theme.ThemeVeloGo

class ActivitePrincipale : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        oriente(resources.configuration)
        setContent { ThemeVeloGo { Appli() } }
    }

    /** L'activité reste en place quand l'écran tourne ou se déplie : rien n'est perdu. */
    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        oriente(newConfig)
    }

    /** Un téléphone reste debout, sur un guidon comme dans une poche ; un grand écran tourne comme il veut. */
    @SuppressLint("SourceLockedOrientationActivity")
    private fun oriente(configuration: Configuration) {
        requestedOrientation =
            if (configuration.smallestScreenWidthDp >= GRAND_ECRAN) ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED else ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
    }
}
