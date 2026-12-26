package fr.velogo.mobile.composants

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.theme.VeloGo
import kotlin.math.PI
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * La signature de VeloGo : le bas d'une carte suit le vrai profil de la route. [altitudes] : en mètres, à intervalles réguliers.
 * Rose pour la route faite, bleu pour la route à suivre. Le dessin fait 84 dp de haut et se pose sur le bas de la carte.
 */
@Composable
fun Signature(altitudes: List<Double>, route: Color, modifier: Modifier = Modifier) {
    val bloc = VeloGo.couleurs.bloc
    Canvas(modifier.fillMaxWidth().height(84.dp)) {
        val plusBas = altitudes.min()
        val ecart = max(9.0, altitudes.max() - plusBas)
        val hauteur = min(70.0, 3.2 * sqrt(ecart)).dp.toPx() // une plaine garde une forme, une montagne ne prend pas toute la carte
        val pas = size.width / (altitudes.size - 1)
        val ligne = Path()
        altitudes.forEachIndexed { rang, altitude ->
            val y = size.height - 8.dp.toPx() - ((altitude - plusBas) / ecart).toFloat() * hauteur
            if (rang == 0) ligne.moveTo(0f, y) else ligne.lineTo(rang * pas, y)
        }
        val surface = Path().apply {
            addPath(ligne)
            lineTo(size.width, size.height)
            lineTo(0f, size.height)
            close()
        }
        drawPath(surface, bloc)
        drawPath(ligne, route, style = Stroke(3.4.dp.toPx(), join = StrokeJoin.Round))
    }
}

/** Une route en pointillé : la place d'un profil, sans en inventer un. */
@Composable
fun RouteVide(modifier: Modifier = Modifier) {
    val gris = VeloGo.couleurs.fait
    Canvas(modifier.fillMaxWidth().height(56.dp)) {
        val x = size.width / 390
        val y = 1.dp.toPx()
        val route = Path().apply {
            moveTo(0f, 46 * y)
            cubicTo(60 * x, 46 * y, 90 * x, 40 * y, 130 * x, 34 * y)
            cubicTo(170 * x, 28 * y, 190 * x, 14 * y, 220 * x, 16 * y)
            cubicTo(250 * x, 18 * y, 290 * x, 42 * y, 330 * x, 44 * y)
            cubicTo(370 * x, 46 * y, 380 * x, 40 * y, 390 * x, 40 * y)
        }
        val points = PathEffect.dashPathEffect(floatArrayOf(2.dp.toPx(), 9.dp.toPx()))
        drawPath(route, gris, style = Stroke(3.4.dp.toPx(), cap = StrokeCap.Round, pathEffect = points))
    }
}

/** Trois collines, en attendant le profil de la plus longue sortie. */
@Composable
fun Collines(modifier: Modifier = Modifier) {
    val couleurs = VeloGo.couleurs
    Canvas(modifier) {
        fun colline(couleur: Color, pied: Float, creux: Float, decalage: Float) {
            val crete = Path().apply {
                moveTo(0f, size.height)
                for (rang in 0..TRAITS_DE_CRETE) {
                    val part = rang.toFloat() / TRAITS_DE_CRETE
                    val hauteur = pied + creux + creux * sin(part * 2 * PI + decalage).toFloat()
                    lineTo(part * size.width, size.height - hauteur.dp.toPx())
                }
                lineTo(size.width, size.height)
                close()
            }
            drawPath(crete, couleur)
        }
        drawRect(couleurs.ciel, Offset.Zero, size)
        colline(couleurs.montagnes[0], pied = 56f, creux = 16f, decalage = 1f)
        colline(couleurs.montagnes[1], pied = 36f, creux = 14f, decalage = 3.4f)
        colline(couleurs.montagnes[3], pied = 8f, creux = 12f, decalage = 5f)
    }
}

/** La crête d'une colline est une courbe faite de petits traits droits. */
private const val TRAITS_DE_CRETE = 40
