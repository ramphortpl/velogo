package fr.velogo.mobile.essai

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import fr.velogo.mobile.R
import fr.velogo.mobile.composants.Bloc
import fr.velogo.mobile.composants.BoutonPrincipal
import fr.velogo.mobile.composants.Chiffre
import fr.velogo.mobile.composants.EntreBlocs
import fr.velogo.mobile.composants.Icone
import fr.velogo.mobile.composants.Page
import fr.velogo.mobile.theme.Lettres
import fr.velogo.mobile.theme.VeloGo
import java.util.Locale
import kotlin.time.DurationUnit

@Composable
fun EcranEssaisTechniques(resultats: Resultats, onLance: () -> Unit, onRetour: () -> Unit) {
    Page("Essais techniques", onRetour) {
        Bloc(Modifier.padding(16.dp, 6.dp, 16.dp, 20.dp)) {
            Text("VeloGo calcule deux itinéraires et lit une carte, sans réseau. Tu peux couper Internet.", style = Lettres.texteFeuille)
            BoutonPrincipal(
                if (resultats.enCours) "Essai en cours…" else "Lancer",
                onLance,
                Modifier.fillMaxWidth().padding(top = 16.dp),
                actif = !resultats.enCours,
            )
        }
        EntreBlocs()
        Essai("Dans Corte", "De la gare à la citadelle", resultats.court)
        EntreBlocs()
        Essai("De Corte à Ajaccio", "Par la route, à vélo de route", resultats.long)
        EntreBlocs()
        Essai("Carte hors ligne", "Les noms des rues du centre de Corte", resultats.carte)
        Text(
            "Données : © les contributeurs d'OpenStreetMap, licence ODbL. Carte : Protomaps. Itinéraires : BRouter.",
            Modifier.padding(16.dp, 14.dp),
            VeloGo.couleurs.texte2,
            style = Lettres.legende,
        )
    }
}

@Composable
private fun Essai(titre: String, dessous: String, resultat: Resultat) {
    val couleurs = VeloGo.couleurs
    Bloc(Modifier.padding(16.dp, 16.dp, 16.dp, 18.dp).semantics { liveRegion = LiveRegionMode.Polite }) {
        Text(titre, Modifier.semantics { heading() }, style = Lettres.titre2)
        Text(dessous, color = couleurs.texte2, style = Lettres.legende)
        when (resultat) {
            Resultat.EnAttente -> Unit
            Resultat.EnCours -> Text("Calcul…", Modifier.padding(top = 8.dp), couleurs.texte2, style = Lettres.texteMoyen)
            is Resultat.Trajet -> {
                Chiffre(uneDecimale(resultat.metres / 1000.0), "km", Lettres.chiffreCarte, tailleUnite = 17, Modifier.padding(top = 4.dp))
                Text("Calculé en ${uneDecimale(resultat.duree.toDouble(DurationUnit.SECONDS))}\u00A0s", style = Lettres.nom)
            }
            is Resultat.Rues -> {
                Chiffre(resultat.nombre.toString(), "rues", Lettres.chiffreCarte, tailleUnite = 17, Modifier.padding(top = 4.dp))
                resultat.trouvees.forEach { (nom, trouvee) ->
                    Row(Modifier.padding(top = 4.dp), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
                        Icone(
                            if (trouvee) R.drawable.ic_check else R.drawable.ic_close,
                            if (trouvee) "Trouvée" else "Absente",
                            couleur = if (trouvee) couleurs.vertTexte else couleurs.rouge,
                        )
                        Text(nom, style = Lettres.nom)
                    }
                }
            }
            is Resultat.Echec -> Text(resultat.raison, Modifier.padding(top = 8.dp), couleurs.rouge, style = Lettres.texteMoyen)
        }
    }
}

private fun uneDecimale(nombre: Double) = "%.1f".format(Locale.FRENCH, nombre)
