package fr.velogo.mobile.composants

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.theme.Arrondi
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Une phrase qui passe en bas de l'écran, avec de quoi revenir en arrière. */
@Composable
fun MessageBref(texte: String, modifier: Modifier = Modifier, action: String? = null, onAction: () -> Unit = {}) {
    val couleurs = VeloGo.couleurs
    Row(
        modifier.fillMaxWidth().background(couleurs.texte, Arrondi).heightIn(min = 48.dp).padding(start = 16.dp, end = 4.dp),
        Arrangement.spacedBy(12.dp),
        Alignment.CenterVertically,
    ) {
        Text(texte, Modifier.weight(1f).padding(vertical = 14.dp), couleurs.bloc, style = Lettres.texteMoyen)
        if (action != null) ActionEcrite(action, couleurs.brefLien, onAction)
    }
}

/** Une décision à prendre, au milieu de l'écran. [efface] : l'action ne s'annule pas, elle s'écrit en rouge. */
@Composable
fun Fenetre(
    titre: String,
    texte: String,
    refuser: String,
    accepter: String,
    onAccepte: () -> Unit,
    onFermee: () -> Unit,
    efface: Boolean = false,
) {
    val couleurs = VeloGo.couleurs
    AlertDialog(
        onFermee,
        confirmButton = { ActionEcrite(accepter, if (efface) couleurs.rouge else couleurs.vertTexte) { onAccepte(); onFermee() } },
        dismissButton = { ActionEcrite(refuser, couleurs.texte, onFermee) },
        title = { Text(titre, style = Lettres.titre2) },
        text = { Text(texte, style = Lettres.texteFeuille) },
        shape = Arrondi,
        containerColor = if (couleurs.sombre) couleurs.pose else couleurs.bloc,
        titleContentColor = couleurs.texte,
        textContentColor = couleurs.texte,
    )
}

@Composable
fun ActionEcrite(texte: String, couleur: Color, onClick: () -> Unit) {
    TextButton(onClick, shape = Arrondi, colors = ButtonDefaults.textButtonColors(contentColor = couleur)) {
        Text(texte, style = Lettres.nom)
    }
}
