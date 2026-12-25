package fr.velogo.mobile.ecrans

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.BoutonPrincipal
import fr.velogo.mobile.composants.RouteVide
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Ce qu'on voit à la place d'une liste encore vide : une route en pointillé, et le bouton qui permet de commencer, s'il existe. */
@Composable
fun BlocVide(titre: String, texte: String? = null, bouton: String? = null, onBouton: () -> Unit = {}) {
    Bloc(Modifier.padding(top = 26.dp, bottom = 30.dp)) {
        RouteVide()
        Column(Modifier.fillMaxWidth().padding(32.dp, 20.dp, 32.dp, 0.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(titre, Modifier.semantics { heading() }, style = Lettres.titre2, textAlign = TextAlign.Center)
            if (texte != null) {
                Text(texte, Modifier.padding(top = 6.dp), VeloGo.couleurs.texte2, style = Lettres.texteFeuille, textAlign = TextAlign.Center)
            }
            if (bouton != null) BoutonPrincipal(bouton, onBouton, Modifier.fillMaxWidth().padding(top = 20.dp))
        }
    }
}
