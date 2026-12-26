package fr.velogo.mobile

import android.app.Application
import android.os.Looper
import androidx.test.core.app.ApplicationProvider
import fr.velogo.mobile.essai.EssaisTechniquesModele
import fr.velogo.mobile.essai.Resultat
import fr.velogo.mobile.essai.Resultats
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf

/** Les essais techniques, avec les données embarquées dans « VeloGo essai ». */
@RunWith(RobolectricTestRunner::class)
class EssaisTechniquesTest {
    private val appli = ApplicationProvider.getApplicationContext<Application>()

    private fun lance(): Resultats {
        val modele = EssaisTechniquesModele(appli)
        modele.lance()
        val limite = System.currentTimeMillis() + 30_000
        while (modele.resultats.enCours && System.currentTimeMillis() < limite) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(20)
        }
        return modele.resultats
    }

    @Test
    fun `le trajet dans Corte se calcule, les rues se lisent, et la Corse manque`() {
        val resultats = lance()
        val court = resultats.court
        assertTrue("$court", court is Resultat.Trajet && court.metres == 2294) // comme brouter.de
        assertEquals(Resultat.Echec("Les données de la Corse ne sont pas sur ce téléphone."), resultats.long)
        assertEquals(Resultat.Rues(155, EssaisTechniquesModele.RUES.associateWith { true }), resultats.carte)
    }

    @Test
    fun `s'il manque un morceau de la Corse, la page le dit en français`() {
        File("../fabrique/corte/dalle-E9_N42.rd5").copyTo(File(appli.getExternalFilesDir("corse"), "dalle-E9_N42.rd5"))
        assertEquals(Resultat.Echec("Aucun trajet. Il manque peut-être un morceau de la Corse."), lance().long)
    }
}
