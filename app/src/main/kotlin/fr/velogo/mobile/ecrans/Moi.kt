package fr.velogo.mobile.ecrans

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.BoutonIcone
import fr.velogo.mobile.composants.Chiffre
import fr.velogo.mobile.composants.Collines
import fr.velogo.mobile.composants.PageOuverte
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo
import java.time.LocalDate

/** Avant la première sortie. Les statistiques, les records et les segments arrivent au jalon 6. */
@Composable
fun EcranMoi(aujourdhui: LocalDate, onReglages: () -> Unit) {
    PageOuverte(haut = VeloGo.couleurs.ciel) {
        Box(Modifier.fillMaxWidth()) {
            Collines(Modifier.matchParentSize())
            CompositionLocalProvider(LocalContentColor provides VeloGo.couleurs.surCiel) {
                Row(
                    Modifier.fillMaxWidth().windowInsetsPadding(WindowInsets.statusBars).heightIn(min = 174.dp).padding(start = 16.dp, end = 6.dp),
                ) {
                    Text("Moi", Modifier.weight(1f).padding(top = 7.dp).semantics { heading() }, style = Lettres.titre)
                    BoutonIcone(R.drawable.ic_settings, "Réglages", onReglages, Modifier.align(Alignment.Top))
                }
            }
        }
        Bloc(Modifier.padding(16.dp, 18.dp, 16.dp, 20.dp)) {
            Text("En ${aujourdhui.year}", Modifier.semantics { heading() }, VeloGo.couleurs.texte2, style = Lettres.semi)
            Chiffre("0", "km", Lettres.chiffreEcran, tailleUnite = 20)
            Text(
                "Tes kilomètres, tes records et tes segments viendront avec ta première sortie.",
                Modifier.padding(top = 14.dp),
                VeloGo.couleurs.texte2,
                style = Lettres.texteMoyen,
            )
        }
    }
}
