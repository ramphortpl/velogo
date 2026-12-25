package fr.velogo.mobile.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.NavBackStack
import androidx.navigation3.runtime.NavEntry
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.rememberDecoratedNavEntries
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator

/**
 * Où l'on est dans l'appli. Chaque onglet garde son propre chemin de pages : on le retrouve comme on l'a laissé. Le retour ramène
 * à « Accueil », puis quitte l'appli.
 */
@Stable
class Navigateur(ongletOuvert: MutableState<Onglet>, private val chemins: Map<Onglet, NavBackStack<NavKey>>) {
    var onglet by ongletOuvert
        private set

    private val chemin get() = chemins.getValue(onglet)

    /** Ouvre un onglet. Toucher celui qui est déjà ouvert ramène à sa première page. */
    fun ouvre(voulu: Onglet) {
        if (voulu == onglet) chemin.subList(1, chemin.size).clear() else onglet = voulu
    }

    /** Ouvre une page par-dessus celle qu'on voit. */
    fun ouvre(page: NavKey) {
        if (chemin.last() != page) chemin.add(page)
    }

    fun retour() {
        if (chemin.size > 1) chemin.removeAt(chemin.lastIndex) else onglet = Onglet.ACCUEIL
    }

    /** Les pages ouvertes, la dernière étant celle qu'on voit. « Accueil » est toujours dessous. */
    @Composable
    fun pages(fabrique: (NavKey) -> NavEntry<NavKey>): List<NavEntry<NavKey>> {
        val pages = Onglet.entries.associateWith { onglet ->
            rememberDecoratedNavEntries(
                backStack = chemins.getValue(onglet),
                entryDecorators = listOf(rememberSaveableStateHolderNavEntryDecorator(), rememberViewModelStoreNavEntryDecorator()),
                entryProvider = fabrique,
            )
        }
        return setOf(Onglet.ACCUEIL, onglet).flatMap(pages::getValue)
    }
}

@Composable
fun rememberNavigateur(): Navigateur {
    val onglet = rememberSaveable { mutableStateOf(Onglet.ACCUEIL) }
    val chemins = Onglet.entries.associateWith { rememberNavBackStack(it.page) }
    return remember { Navigateur(onglet, chemins) }
}
