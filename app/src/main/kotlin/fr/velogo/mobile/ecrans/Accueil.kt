package fr.velogo.mobile.ecrans

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.Chiffre
import fr.velogo.mobile.composants.EntreBlocs
import fr.velogo.mobile.composants.Page
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo
import java.time.DayOfWeek
import java.time.LocalDate

/** Avant la première sortie. La semaine et les sorties se rempliront au jalon 6. */
@Composable
fun EcranAccueil(aujourdhui: LocalDate, avecLogo: Boolean, onRouler: () -> Unit) {
    Page("Accueil", avecLogo = avecLogo) {
        Bloc(Modifier.padding(16.dp, 6.dp, 16.dp, 20.dp)) {
            Text("Cette semaine", Modifier.semantics { heading() }, VeloGo.couleurs.texte2, style = Lettres.semi)
            Chiffre("0", "km", Lettres.chiffreEcran)
            JoursDeLaSemaine(aujourdhui.dayOfWeek)
        }
        EntreBlocs()
        BlocVide(
            "Aucune sortie pour l'instant",
            "La première s'affichera ici, avec sa carte et son profil.",
            bouton = "Rouler" to onRouler,
        )
    }
}

/** Un trait par jour, et aujourd'hui en vert vif. TalkBack n'en dit rien : il n'y a encore rien à compter. */
@Composable
private fun JoursDeLaSemaine(aujourdhui: DayOfWeek) {
    val couleurs = VeloGo.couleurs
    Row(Modifier.fillMaxWidth().padding(top = 60.dp).clearAndSetSemantics {}, Arrangement.spacedBy(8.dp)) {
        DayOfWeek.entries.zip("LMMJVSD".toList()) { jour, lettre ->
            val enCours = jour == aujourdhui
            Column(Modifier.weight(1f), Arrangement.spacedBy(7.dp), Alignment.CenterHorizontally) {
                Box(Modifier.fillMaxWidth().height(4.dp).background(if (enCours) couleurs.vif else couleurs.filet))
                Text(
                    lettre.toString(),
                    Modifier.background(if (enCours) couleurs.vif else couleurs.bloc).widthIn(min = 26.dp).padding(vertical = 1.5.dp),
                    if (enCours) couleurs.surVif else couleurs.texte2,
                    style = if (enCours) Lettres.libelle.copy(fontWeight = FontWeight.Bold) else Lettres.libelle,
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}
