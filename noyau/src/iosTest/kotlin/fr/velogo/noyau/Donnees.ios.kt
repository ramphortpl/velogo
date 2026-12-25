package fr.velogo.noyau

import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.toKString
import okio.Path
import okio.Path.Companion.toPath
import platform.posix.getenv

/** L'iPhone simulé démarre ailleurs que dans le projet : noyau/build.gradle.kts lui donne l'adresse. */
@OptIn(ExperimentalForeignApi::class)
actual val donneesDeCorte: Path = checkNotNull(getenv("VELOGO_CORTE")) { "VELOGO_CORTE manque" }.toKString().toPath()
