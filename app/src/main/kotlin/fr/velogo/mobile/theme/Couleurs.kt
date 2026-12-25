package fr.velogo.mobile.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/** Les couleurs de docs/STYLE.md, par leur rôle. Un écran n'en écrit jamais d'autres. */
@Immutable
data class Couleurs(
    val sombre: Boolean,
    val fond: Color,
    val bloc: Color,
    /** Ce qui est posé sur une carte. */
    val pose: Color,
    val doux: Color,
    val texte: Color,
    val texte2: Color,
    val filet: Color,
    val vif: Color,
    val surVif: Color,
    val fonce: Color,
    val surFonce: Color,
    /** La route faite. */
    val rose: Color,
    val terminer: Color,
    /** La route à suivre. */
    val bleu: Color,
    /** La partie de la route à suivre déjà faite. */
    val fait: Color,
    /** Le maillot du premier, et rien d'autre. */
    val jaune: Color,
    val ambre: Color,
    val ambreTexte: Color,
    val rouge: Color,
    val nord: Color,
    val vertTexte: Color,
    /** Dans un message bref, dont le fond est la couleur du texte. */
    val brefLien: Color,
    val voile: Color,
    val ciel: Color,
    val surCiel: Color,
    /** De la plus lointaine à la plus proche. */
    val montagnes: List<Color>,
)

val CouleursClaires = Couleurs(
    sombre = false,
    fond = Color(0xFFE2EBE6),
    bloc = Color(0xFFFFFFFF),
    pose = Color(0xFFFFFFFF),
    doux = Color(0xFFEDF5F1),
    texte = Color(0xFF06231B),
    texte2 = Color(0xFF51635B),
    filet = Color(0xFFD8E4DE),
    vif = Color(0xFF01CD95),
    surVif = Color(0xFF04221A),
    fonce = Color(0xFF014A38),
    surFonce = Color(0xFFFFFFFF),
    rose = Color(0xFFE70180),
    terminer = Color(0xFFE5017F),
    bleu = Color(0xFF1565C0),
    fait = Color(0xFF7C8B84),
    jaune = Color(0xFFFFD400),
    ambre = Color(0xFFFFA91F),
    ambreTexte = Color(0xFF965800),
    rouge = Color(0xFFC4221B),
    nord = Color(0xFFC4221B),
    vertTexte = Color(0xFF0A7A4A),
    brefLien = Color(0xFF01CD95),
    voile = Color(0xFF04140E).copy(alpha = .52f),
    ciel = Color(0xFF01CD95),
    surCiel = Color(0xFF04221A),
    montagnes = listOf(Color(0xFF02B283), Color(0xFF038F6B), Color(0xFF036A50), Color(0xFF014A38)),
)

val CouleursSombres = Couleurs(
    sombre = true,
    fond = Color(0xFF000000),
    bloc = Color(0xFF0D211B),
    pose = Color(0xFF1D3A31),
    doux = Color(0xFF17312A),
    texte = Color(0xFFEEF8F3),
    texte2 = Color(0xFF9FB8AE),
    filet = Color(0xFF21392F),
    vif = Color(0xFF01CD95),
    surVif = Color(0xFF04221A),
    fonce = Color(0xFFEEF8F3),
    surFonce = Color(0xFF04221A),
    rose = Color(0xFFFF3FA6),
    terminer = Color(0xFFE5017F),
    bleu = Color(0xFF5AA5F5),
    fait = Color(0xFF7E9188),
    jaune = Color(0xFFFFD400),
    ambre = Color(0xFFFFA91F),
    ambreTexte = Color(0xFFFFB648),
    rouge = Color(0xFFFF8F84),
    nord = Color(0xFFFF5C4D),
    vertTexte = Color(0xFF01CD95),
    brefLien = Color(0xFF014A38),
    voile = Color(0xFF000000).copy(alpha = .62f),
    ciel = Color(0xFF06291F),
    surCiel = Color(0xFFEEF8F3),
    montagnes = listOf(Color(0xFF07402F), Color(0xFF07593F), Color(0xFF057D59), Color(0xFF02A578)),
)
