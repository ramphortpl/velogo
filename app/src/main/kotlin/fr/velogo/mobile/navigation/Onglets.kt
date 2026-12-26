package fr.velogo.mobile.navigation

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsBottomHeight
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DividerDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.navigation3.runtime.NavKey
import fr.velogo.mobile.R
import fr.velogo.mobile.composants.Filet
import fr.velogo.mobile.composants.Icone
import fr.velogo.mobile.composants.TEXTES_AGRANDIS
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Les onglets, dans leur ordre. « Communauté » viendra se placer avant « Moi », au jalon 11. */
enum class Onglet(val page: NavKey, val nom: String, @DrawableRes val icone: Int, @DrawableRes val iconeOuverte: Int) {
    ACCUEIL(Accueil, "Accueil", R.drawable.ic_home, R.drawable.ic_home_plein),
    ITINERAIRES(Itineraires, "Itinéraires", R.drawable.ic_route, R.drawable.ic_route_plein),
    ROULER(Rouler, "Rouler", R.drawable.ic_directions_bike, R.drawable.ic_directions_bike),
    MOI(Moi, "Moi", R.drawable.ic_account_circle, R.drawable.ic_account_circle_plein),
}

private val CASE_DU_BAS = 64.dp

/** Ce que prend la barre du bas, avec son filet, au-dessus de la barre de gestes du téléphone. */
val HAUTEUR_DE_LA_BARRE = CASE_DU_BAS + DividerDefaults.Thickness

/** En bas, sur un téléphone. */
@Composable
fun BarreDOnglets(ouvert: Onglet, onOnglet: (Onglet) -> Unit) {
    Column(Modifier.background(VeloGo.couleurs.bloc)) {
        Filet()
        NomsBornes {
            Row(Modifier.fillMaxWidth().selectableGroup()) {
                for (onglet in Onglet.entries) {
                    CaseDOnglet(onglet, onglet == ouvert, CASE_DU_BAS, 27.dp, Lettres.onglet, enBas = true, { onOnglet(onglet) }, Modifier.weight(1f))
                }
            }
        }
        Spacer(Modifier.windowInsetsBottomHeight(WindowInsets.navigationBars))
    }
}

/** À gauche, sur une tablette. */
@Composable
fun ColonneDOnglets(ouvert: Onglet, onOnglet: (Onglet) -> Unit) {
    Row(Modifier.fillMaxHeight().background(VeloGo.couleurs.bloc).windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Start))) {
        Column(
            Modifier.width(92.dp)
                .verticalScroll(rememberScrollState())
                .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Vertical)),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Image(painterResource(R.drawable.logo), "VeloGo", Modifier.padding(top = 8.dp, bottom = 28.dp).size(52.dp))
            NomsBornes {
                Column(Modifier.selectableGroup()) {
                    for (onglet in Onglet.entries) {
                        CaseDOnglet(onglet, onglet == ouvert, 76.dp, 28.dp, Lettres.ongletCote, enBas = false, { onOnglet(onglet) }, Modifier.fillMaxWidth())
                    }
                }
            }
        }
        VerticalDivider(color = VeloGo.couleurs.filet)
    }
}

/** Une case. « Rouler » est pleine, vert vif ; ouverte, elle porte une barre. */
@Composable
private fun CaseDOnglet(
    onglet: Onglet,
    ouvert: Boolean,
    hauteur: Dp,
    icone: Dp,
    lettres: TextStyle,
    enBas: Boolean,
    onClick: () -> Unit,
    modifier: Modifier,
) {
    val couleurs = VeloGo.couleurs
    val rouler = onglet == Onglet.ROULER
    val encre = when {
        rouler -> couleurs.surVif
        ouvert -> couleurs.texte
        else -> couleurs.texte2
    }
    Box(
        modifier.height(hauteur)
            .background(if (rouler) couleurs.vif else couleurs.bloc)
            .selectable(ouvert, role = Role.Tab, onClick = onClick),
        Alignment.Center,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(3.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Icone(if (ouvert) onglet.iconeOuverte else onglet.icone, null, taille = icone, couleur = encre)
            Text(onglet.nom, color = encre, style = if (ouvert || rouler) lettres.copy(fontWeight = FontWeight.Bold) else lettres, maxLines = 1)
        }
        if (rouler && ouvert) {
            val barre = if (enBas) Modifier.align(Alignment.BottomCenter).padding(bottom = 3.dp).size(30.dp, 4.dp) else Modifier.align(Alignment.CenterStart).padding(start = 4.dp).size(4.dp, 30.dp)
            Box(barre.background(couleurs.surVif))
        }
    }
}

/** Les noms des onglets s'agrandissent jusqu'à 130 %, pas plus : au-delà, ils ne tiendraient plus dans leur case. */
@Composable
private fun NomsBornes(contenu: @Composable () -> Unit) {
    val densite = LocalDensity.current
    CompositionLocalProvider(LocalDensity provides Density(densite.density, densite.fontScale.coerceAtMost(TEXTES_AGRANDIS)), contenu)
}
