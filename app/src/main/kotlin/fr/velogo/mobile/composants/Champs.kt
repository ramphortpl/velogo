package fr.velogo.mobile.composants

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.theme.Arrondi
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Au-delà, ce qui tient côte à côte s'empile : voir « Textes agrandis » dans docs/STYLE.md. */
const val TEXTES_AGRANDIS = 1.3f

/** Quelques choix côte à côte, un seul allumé. */
@Composable
fun Choix(options: List<String>, choisie: String, onChoix: (String) -> Unit, modifier: Modifier = Modifier) {
    val couleurs = VeloGo.couleurs
    val cadre = modifier.fillMaxWidth().clip(Arrondi).border(1.5.dp, couleurs.fonce, Arrondi).selectableGroup()

    @Composable
    fun option(nom: String, modifier: Modifier) {
        val oui = nom == choisie
        Box(
            modifier.heightIn(min = 48.dp)
                .background(if (oui) couleurs.fonce else couleurs.bloc)
                .selectable(oui, role = Role.RadioButton) { onChoix(nom) }
                .padding(horizontal = 4.dp),
            Alignment.Center,
        ) {
            Text(
                nom,
                color = if (oui) couleurs.surFonce else couleurs.texte,
                style = if (oui) Lettres.gras else Lettres.semi,
                textAlign = TextAlign.Center,
            )
        }
    }
    if (LocalDensity.current.fontScale > TEXTES_AGRANDIS) {
        Column(cadre) {
            options.forEachIndexed { rang, nom ->
                if (rang > 0) HorizontalDivider(thickness = 1.5.dp, color = couleurs.fonce)
                option(nom, Modifier.fillMaxWidth())
            }
        }
    } else {
        Row(cadre.height(IntrinsicSize.Min)) {
            options.forEachIndexed { rang, nom ->
                if (rang > 0) VerticalDivider(thickness = 1.5.dp, color = couleurs.fonce)
                option(nom, Modifier.weight(1f).fillMaxHeight())
            }
        }
    }
}

/** L'interrupteur d'Android, à nos couleurs. */
@Composable
fun Interrupteur(allume: Boolean, description: String, onChange: (Boolean) -> Unit, modifier: Modifier = Modifier) {
    val couleurs = VeloGo.couleurs
    val plein = if (couleurs.sombre) couleurs.vif else couleurs.fonce
    Switch(
        allume,
        onChange,
        modifier.semantics { contentDescription = description },
        colors = SwitchDefaults.colors(
            checkedThumbColor = if (couleurs.sombre) couleurs.surVif else couleurs.surFonce,
            checkedTrackColor = plein,
            checkedBorderColor = plein,
            uncheckedThumbColor = couleurs.texte2,
            uncheckedTrackColor = couleurs.doux,
            uncheckedBorderColor = couleurs.texte2,
        ),
    )
}

/** Un champ, son étiquette toujours visible. [erreur] : ce qu'il faut corriger. */
@Composable
fun Champ(etiquette: String, saisie: TextFieldState, modifier: Modifier = Modifier, erreur: String? = null) {
    val couleurs = VeloGo.couleurs
    val interactions = remember { MutableInteractionSource() }
    val actif by interactions.collectIsFocusedAsState()
    val (trait, couleur) = when {
        erreur != null -> 2.5.dp to couleurs.rouge
        actif -> 2.5.dp to couleurs.fonce
        else -> 1.5.dp to couleurs.texte2
    }
    Column(modifier) {
        BasicTextField(
            saisie,
            Modifier.fillMaxWidth().semantics {
                contentDescription = etiquette
                if (erreur != null) error(erreur)
            },
            textStyle = Lettres.valeur.copy(color = couleurs.texte),
            lineLimits = TextFieldLineLimits.SingleLine,
            interactionSource = interactions,
            cursorBrush = SolidColor(couleurs.fonce),
            decorator = { champ ->
                Column(
                    Modifier.background(couleurs.bloc, Arrondi).border(trait, couleur, Arrondi).padding(14.dp, 8.dp, 14.dp, 10.dp),
                ) {
                    Text(etiquette, color = couleurs.texte2, style = Lettres.libelle)
                    champ()
                }
            },
        )
        if (erreur != null) Text(erreur, Modifier.padding(top = 5.dp), couleurs.rouge, style = Lettres.legende)
    }
}
