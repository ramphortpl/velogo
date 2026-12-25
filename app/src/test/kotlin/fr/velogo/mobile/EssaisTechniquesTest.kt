package fr.velogo.mobile

import android.app.Application
import android.os.Looper
import androidx.test.core.app.ApplicationProvider
import fr.velogo.mobile.essai.EssaisTechniquesModele
import fr.velogo.mobile.essai.Resultat
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf

/** Les essais techniques, avec les données embarquées dans « VeloGo essai ». */
@RunWith(RobolectricTestRunner::class)
class EssaisTechniquesTest {
    @Test
    fun `le trajet dans Corte se calcule, les rues se lisent, et la Corse manque`() {
        val modele = EssaisTechniquesModele(ApplicationProvider.getApplicationContext<Application>())
        modele.lance()
        val limite = System.currentTimeMillis() + 30_000
        while (modele.resultats.enCours && System.currentTimeMillis() < limite) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(20)
        }
        val court = modele.resultats.court
        assertTrue("$court", court is Resultat.Trajet && court.metres == 2294) // comme brouter.de
        assertEquals(Resultat.Echec("Les données de la Corse ne sont pas sur ce téléphone."), modele.resultats.long)
        assertEquals(Resultat.Rues(155, EssaisTechniquesModele.RUES.associateWith { true }), modele.resultats.carte)
    }
}
