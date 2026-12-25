package fr.velogo.mobile.composants

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsBottomHeight
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.windowInsetsTopHeight
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/** Une page : son titre, qui reste en haut, puis des blocs qui défilent. [onRetour] : la flèche, pour une page ouverte depuis une autre. */
@Composable
fun Page(titre: String, onRetour: (() -> Unit)? = null, avecLogo: Boolean = false, blocs: @Composable ColumnScope.() -> Unit) {
    CadreDePage {
        BarreDeTitre(titre, onRetour, avecLogo)
        Defilant(blocs)
    }
}

/** Une page sans barre de titre, dont le dessin monte sous l'heure et la batterie. [haut] : la couleur qui reste derrière elles. */
@Composable
fun PageOuverte(haut: Color, blocs: @Composable ColumnScope.() -> Unit) {
    Box {
        CadreDePage { Defilant(blocs) }
        CadreDePage(Color.Transparent) { Spacer(Modifier.fillMaxWidth().windowInsetsTopHeight(WindowInsets.statusBars).background(haut)) }
    }
}

/** Sur un grand écran, une page garde une largeur de lecture, au milieu. */
@Composable
fun CadreDePage(fond: Color = VeloGo.couleurs.fond, contenu: @Composable ColumnScope.() -> Unit) {
    Box(Modifier.fillMaxSize().background(fond), Alignment.TopCenter) {
        Column(Modifier.widthIn(max = 600.dp).fillMaxSize(), content = contenu)
    }
}

@Composable
private fun Defilant(blocs: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState())) {
        blocs()
        Spacer(Modifier.windowInsetsBottomHeight(WindowInsets.navigationBars))
    }
}

@Composable
fun BarreDeTitre(titre: String, onRetour: (() -> Unit)? = null, avecLogo: Boolean = false) {
    Row(
        Modifier.fillMaxWidth()
            .background(VeloGo.couleurs.bloc)
            .windowInsetsPadding(WindowInsets.statusBars)
            .heightIn(min = 54.dp)
            .padding(start = if (onRetour == null) 16.dp else 4.dp, end = 6.dp),
        Arrangement.spacedBy(if (avecLogo) 12.dp else 4.dp),
        Alignment.CenterVertically,
    ) {
        if (onRetour != null) BoutonIcone(R.drawable.ic_arrow_back, "Retour", onRetour)
        if (avecLogo) Image(painterResource(R.drawable.logo), "VeloGo", Modifier.size(42.dp))
        Text(titre, Modifier.semantics { heading() }, style = if (onRetour == null) Lettres.titre else Lettres.titreRetour)
    }
}
