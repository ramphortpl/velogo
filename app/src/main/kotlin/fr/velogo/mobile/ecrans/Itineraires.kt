package fr.velogo.mobile.ecrans

import androidx.compose.runtime.Composable
import fr.velogo.mobile.composants.Page

/** La carte où tracer, et les itinéraires enregistrés, arrivent au jalon 7. */
@Composable
fun EcranItineraires() {
    Page("Itinéraires") { BlocVide("Aucun itinéraire enregistré") }
}
