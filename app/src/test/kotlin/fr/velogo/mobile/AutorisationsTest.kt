package fr.velogo.mobile

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Ce que l'appli demande à Android. Une bibliothèque ne doit rien y ajouter en douce. */
@RunWith(RobolectricTestRunner::class)
class AutorisationsTest {
    private val contexte = ApplicationProvider.getApplicationContext<Context>()

    @Test
    fun `aucune autorisation avant le jalon 3`() {
        val demandees = contexte.packageManager.getPackageInfo(contexte.packageName, PackageManager.GET_PERMISSIONS).requestedPermissions.orEmpty()
        // Celle-ci ne donne accès à rien : une bibliothèque d'Android s'en sert pour fermer la porte aux autres applis.
        assertEquals(listOf("${contexte.packageName}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"), demandees.toList())
    }

    @Test
    fun `rien ne part dans le cloud d'Android`() {
        assertEquals(0, contexte.applicationInfo.flags and ApplicationInfo.FLAG_ALLOW_BACKUP)
    }
}
