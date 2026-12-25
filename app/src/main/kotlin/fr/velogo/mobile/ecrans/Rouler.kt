package fr.velogo.mobile.ecrans

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.composants.BarreDeTitre
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.CadreDePage
import fr.velogo.mobile.composants.GrandBouton
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** « Démarrer » est déjà à sa place, sous le pouce. La carte viendra au-dessus, au jalon 4. */
@Composable
fun EcranRouler() {
    CadreDePage {
        BarreDeTitre("Rouler")
        Spacer(Modifier.weight(1f))
        Bloc(Modifier.navigationBarsPadding().padding(16.dp, 14.dp, 16.dp, 18.dp)) {
            Text(
                "L'enregistrement arrive au jalon 3.",
                Modifier.fillMaxWidth().padding(bottom = 14.dp),
                VeloGo.couleurs.texte2,
                style = Lettres.texteFeuille,
                textAlign = TextAlign.Center,
            )
            GrandBouton("Démarrer", onClick = {}, Modifier.fillMaxWidth(), actif = false)
        }
    }
}
