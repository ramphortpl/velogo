package fr.velogo.mobile.essai

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.BoutonCarre
import fr.velogo.mobile.composants.BoutonPrincipal
import fr.velogo.mobile.composants.BoutonQuiEfface
import fr.velogo.mobile.composants.BoutonSecond
import fr.velogo.mobile.composants.BoutonSimple
import fr.velogo.mobile.composants.Champ
import fr.velogo.mobile.composants.Chiffre
import fr.velogo.mobile.composants.Choix
import fr.velogo.mobile.composants.EntreBlocs
import fr.velogo.mobile.composants.Fenetre
import fr.velogo.mobile.composants.Feuille
import fr.velogo.mobile.composants.Filet
import fr.velogo.mobile.composants.GrandBouton
import fr.velogo.mobile.composants.Interrupteur
import fr.velogo.mobile.composants.Lien
import fr.velogo.mobile.composants.Ligne
import fr.velogo.mobile.composants.MessageBref
import fr.velogo.mobile.composants.OptionDeFeuille
import fr.velogo.mobile.composants.Page
import fr.velogo.mobile.composants.Signature
import fr.velogo.mobile.composants.TitreDeFeuille
import fr.velogo.mobile.composants.TitreDePartie
import fr.velogo.mobile.navigation.BarreDOnglets
import fr.velogo.mobile.navigation.Onglet
import fr.velogo.mobile.theme.Couleurs
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo

/**
 * L'image 47, faite avec les vrais composants : ce qu'on voit ici est ce que les écrans emploient. Le GPS, la carte et le guidage
 * s'y ajoutent à leur jalon (3, 4 et 8).
 */
@Composable
fun EcranComposants(onRetour: () -> Unit) {
    Page("Composants", onRetour) {
        Partie("Couleurs", premiere = true) { Nuances() }
        Partie("Lettres") { Alphabet() }
        Partie("Boutons") { Boutons() }
        Partie("Choisir et écrire") { Champs() }
        Partie("Feuille, depuis le bas") { UneFeuille() }
        Partie("Messages") { Messages() }
        Partie("Lignes", marge = false) { Lignes() }
        Partie("La signature", marge = false) { Signatures() }
        Partie("Barre du bas", marge = false) { Onglets() }
    }
}

@Composable
private fun Partie(titre: String, premiere: Boolean = false, marge: Boolean = true, contenu: @Composable ColumnScope.() -> Unit) {
    if (!premiere) EntreBlocs()
    Bloc {
        TitreDePartie(titre)
        Column(if (marge) Modifier.padding(16.dp, 0.dp, 16.dp, 18.dp) else Modifier, Arrangement.spacedBy(if (marge) 10.dp else 0.dp), content = contenu)
    }
}

private val NUANCES = listOf<Pair<String, Couleurs.() -> Color>>(
    "Fond" to { fond },
    "Bloc" to { bloc },
    "Posé sur la carte" to { pose },
    "Fond doux" to { doux },
    "Filet" to { filet },
    "Texte" to { texte },
    "Texte second" to { texte2 },
    "Vert vif" to { vif },
    "Vert foncé" to { fonce },
    "Rose, la route" to { rose },
    "Rose du bouton" to { terminer },
    "Bleu, à suivre" to { bleu },
    "Partie faite" to { fait },
    "Jaune, le maillot" to { jaune },
    "Ambre, aplat" to { ambre },
    "Ambre, texte" to { ambreTexte },
    "Rouge, l'erreur" to { rouge },
    "Rouge, le nord" to { nord },
)

@Composable
private fun Nuances() {
    for (paire in NUANCES.chunked(2)) {
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            for ((nom, choix) in paire) {
                val couleur = VeloGo.couleurs.choix()
                Row(Modifier.weight(1f), Arrangement.spacedBy(10.dp), Alignment.CenterVertically) {
                    Box(Modifier.size(44.dp).background(couleur).border(1.dp, VeloGo.couleurs.filet))
                    Column {
                        Text(nom, style = Lettres.semi)
                        Text("#%06X".format(couleur.toArgb() and 0xFFFFFF), color = VeloGo.couleurs.texte2, style = Lettres.libelle)
                    }
                }
            }
        }
    }
}

@Composable
private fun Alphabet() {
    @Composable
    fun lettres(usage: String, exemple: @Composable () -> Unit) = Column {
        exemple()
        Text(usage, color = VeloGo.couleurs.texte2, style = Lettres.libelle)
    }

    @Composable
    fun lettres(usage: String, exemple: String, style: TextStyle) = lettres(usage) { Text(exemple, style = style) }

    lettres("Chiffre d'un écran, 64") { Chiffre("80,6", "km", Lettres.chiffreEcran) }
    lettres("Chiffre d'un panneau, 50") { Chiffre("12,7", "km", Lettres.chiffrePanneau) }
    lettres("Distance d'une sortie, 42") { Chiffre("26,2", "km", Lettres.chiffreCarte) }
    lettres("Titre d'un onglet, 28 élargi", "Itinéraires", Lettres.titre)
    lettres("Titre d'une sortie, 27", "Sortie du matin", Lettres.titreSortie)
    lettres("Titre d'une page, à côté du retour, 24 élargi", "Mes itinéraires", Lettres.titreRetour)
    lettres("Titre de partie, 21", "Profil", Lettres.titre2)
    lettres("Chiffre du détail, 23", "1:12:01", Lettres.chiffreDetail)
    lettres("Chiffre secondaire, 19", "468\u00A0m", Lettres.chiffre)
    lettres("Nom, 16", "Provence-Alpes-Côte d'Azur", Lettres.nom)
    lettres("Texte, 15 et 16", "Le GPS cherche ses satellites.", Lettres.texte)
    lettres("Légende, 14", "Hier à 9:12", Lettres.legende.copy(color = VeloGo.couleurs.texte2))
}

@Composable
private fun Boutons() {
    val large = Modifier.fillMaxWidth()
    GrandBouton("Démarrer", {}, large)
    BoutonPrincipal("Démarrer le guidage", {}, large)
    BoutonSecond("Partir de ma position", {}, large, R.drawable.ic_my_location)
    BoutonQuiEfface("Supprimer", {}, large, R.drawable.ic_delete)
    BoutonSimple("Envoyer plutôt le fichier GPX", {}, large)
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
        BoutonCarre(R.drawable.ic_bookmark, "Enregistrer l'itinéraire", {})
        Lien("Actualiser la liste", {})
    }
    BoutonPrincipal("Démarrer le guidage", {}, large, actif = false)
    Text("Éteint : l'écran dit ce qui manque, ici «\u00A0Calcul de l'itinéraire…\u00A0»", color = VeloGo.couleurs.texte2, style = Lettres.legende)
}

@Composable
private fun Champs() {
    var allure by rememberSaveable { mutableStateOf("Normale") }
    var gauche by rememberSaveable { mutableStateOf(true) }
    var droite by rememberSaveable { mutableStateOf(false) }
    val titre = rememberTextFieldState("Dimanche 9\u00A0h")
    val nom = rememberTextFieldState()
    Choix(listOf("Tranquille", "Normale", "Sportive"), allure, { allure = it })
    Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
        Interrupteur(gauche, "Premier interrupteur", { gauche = it })
        Interrupteur(droite, "Deuxième interrupteur", { droite = it })
        Text("Allumé, éteint", color = VeloGo.couleurs.texte2, style = Lettres.legende)
    }
    Champ("Titre", titre)
    Champ("Nom", nom, erreur = if (nom.text.isBlank()) "Il faut un nom." else null)
}

private val VELOS = listOf("Vélo de route", "VTC · Gravel", "VTT")

@Composable
private fun UneFeuille() {
    var velo by rememberSaveable { mutableStateOf(VELOS[1]) }
    var ouverte by rememberSaveable { mutableStateOf(false) }
    BoutonSecond(velo, { ouverte = true }, Modifier.fillMaxWidth())
    if (ouverte) {
        Feuille(onFermee = { ouverte = false }) { ferme ->
            TitreDeFeuille("Vélo")
            for (choix in VELOS) {
                OptionDeFeuille(choix, choix == velo, onClick = {
                    velo = choix
                    ferme()
                })
            }
        }
    }
}

@Composable
private fun Messages() {
    var ouverte by rememberSaveable { mutableStateOf(false) }
    MessageBref("Tracé effacé.", action = "Annuler" to {})
    BoutonSecond("Ouvrir une fenêtre", { ouverte = true }, Modifier.fillMaxWidth())
    if (ouverte) {
        Fenetre(
            "Supprimer ce segment\u00A0?",
            "Tes sorties ne sont pas touchées.",
            refuser = "Garder",
            accepter = "Supprimer",
            onAccepte = {},
            onFermee = { ouverte = false },
            efface = true,
        )
    }
}

/** L'image 47 en montre d'autres, qui viennent avec leur écran : téléchargement au jalon 5, sortie, segment et record au jalon 6. */
@Composable
private fun Lignes() {
    Filet()
    Ligne("Provence-Alpes-Côte d'Azur", dessous = "742\u00A0Mo")
    Filet()
    Ligne("Mes sorties", icone = R.drawable.ic_history, valeur = "214", onClick = {})
}

@Composable
private fun Signatures() {
    for (route in listOf(VeloGo.couleurs.rose, VeloGo.couleurs.bleu)) {
        Box(Modifier.fillMaxWidth().height(128.dp).background(VeloGo.couleurs.fond), Alignment.BottomCenter) {
            Signature(if (route == VeloGo.couleurs.rose) CORTE_AJACCIO else CORTE_AJACCIO.reversed(), route)
        }
    }
    Text("Rose : la route faite. Bleu : la route à suivre.", Modifier.padding(16.dp, 10.dp, 16.dp, 18.dp), VeloGo.couleurs.texte2, style = Lettres.legende)
}

@Composable
private fun Onglets() {
    var onglet by rememberSaveable { mutableStateOf(Onglet.ACCUEIL) }
    BarreDOnglets(onglet) { onglet = it }
}

/** Les altitudes de Corte à Ajaccio, par le col de Vizzavona, tous les kilomètres environ. */
private val CORTE_AJACCIO = listOf(
    446, 416, 440, 494, 524, 580, 635, 696, 734, 742, 723, 672, 623, 574, 525, 470, 439, 437, 475, 547, 610, 664, 735, 816, 820, 809, 812,
    827, 870, 921, 971, 1042, 1110, 1141, 1071, 986, 901, 819, 777, 737, 691, 651, 630, 573, 517, 456, 422, 408, 389, 352, 329, 306, 282,
    266, 252, 243, 226, 213, 196, 179, 178, 181, 195, 166, 131, 106, 67, 52, 40, 35, 42, 46, 52, 61, 39, 29, 11, 7, 13,
).map(Int::toDouble)
