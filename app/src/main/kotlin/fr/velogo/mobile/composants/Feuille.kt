package fr.velogo.mobile.composants

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.SheetValue
import androidx.compose.material3.Text
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo
import kotlinx.coroutines.launch

/**
 * Un menu ou un choix, qui monte du bas, et qui défile s'il est plus haut que l'écran. [contenu] reçoit de quoi la refermer en
 * douceur, une fois le choix fait.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Feuille(onFermee: () -> Unit, contenu: @Composable (ferme: () -> Unit) -> Unit) {
    val etat = rememberBottomSheetState(SheetValue.Hidden, setOf(SheetValue.Hidden, SheetValue.Expanded))
    val portee = rememberCoroutineScope()
    ModalBottomSheet(
        onFermee,
        sheetState = etat,
        shape = RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp),
        containerColor = VeloGo.couleurs.bloc,
        contentColor = VeloGo.couleurs.texte,
        scrimColor = VeloGo.couleurs.voile,
        dragHandle = { Poignee() },
    ) {
        Column(Modifier.verticalScroll(rememberScrollState())) {
            contenu { portee.launch { etat.hide() }.invokeOnCompletion { onFermee() } }
        }
    }
}

@Composable
fun Poignee() {
    Box(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 4.dp), Alignment.Center) {
        Box(Modifier.size(36.dp, 4.dp).background(VeloGo.couleurs.texte2.copy(alpha = .55f), RoundedCornerShape(2.dp)))
    }
}

/** Ce qu'on choisit, au-dessus des choix. */
@Composable
fun TitreDeFeuille(titre: String) {
    Text(titre, Modifier.padding(16.dp, 4.dp, 16.dp, 6.dp), VeloGo.couleurs.texte2, style = Lettres.legende)
}

@Composable
fun OptionDeFeuille(nom: String, choisie: Boolean, onClick: () -> Unit, dessous: String? = null) {
    val couleurs = VeloGo.couleurs
    Row(
        Modifier.fillMaxWidth()
            .background(if (choisie) couleurs.doux else couleurs.bloc)
            .selectable(choisie, role = Role.RadioButton, onClick = onClick)
            .heightIn(min = 56.dp)
            .padding(16.dp, 8.dp),
        Arrangement.spacedBy(14.dp),
        Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(nom, style = Lettres.nom)
            if (dessous != null) Text(dessous, color = couleurs.texte2, style = Lettres.legende)
        }
        if (choisie) Icone(R.drawable.ic_check, null, taille = 26.dp)
    }
}
