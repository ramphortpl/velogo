package fr.velogo.mobile.essai

import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey
import fr.velogo.mobile.navigation.Navigateur

/** Rien dans la vraie appli : ces pages n'existent que dans « VeloGo essai ». */
@Composable
@Suppress("UNUSED_PARAMETER")
fun LiensDEssai(ouvre: (NavKey) -> Unit) = Unit

@Suppress("UNUSED_PARAMETER", "UnusedReceiverParameter")
fun EntryProviderScope<NavKey>.pagesDEssai(navigateur: Navigateur) = Unit
