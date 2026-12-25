package fr.velogo.donnees

import androidx.room3.ConstructedBy
import androidx.room3.Dao
import androidx.room3.Database
import androidx.room3.Entity
import androidx.room3.Insert
import androidx.room3.PrimaryKey
import androidx.room3.Query
import androidx.room3.Room
import androidx.room3.RoomDatabase
import androidx.room3.RoomDatabaseConstructor
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest

/**
 * Une base d'essai, le temps que les vraies tables arrivent, au jalon 3 : Room, son générateur de code et SQLite s'entendent, sur
 * l'ordinateur comme sur un iPhone simulé.
 */
class BaseDEssaiTest {
    @Test
    fun ce_qu_on_range_se_retrouve() = runTest {
        val base = Room.inMemoryDatabaseBuilder<BaseDEssai>(BaseDEssaiConstructor::initialize).setDriver(BundledSQLiteDriver()).build()
        try {
            base.sorties().ajoute(SortieDEssai(nom = "Col de Sorba", metres = 38_400.5))
            base.sorties().ajoute(SortieDEssai(nom = "Route de Baliri", metres = 2_294.0))
            assertEquals(listOf("Col de Sorba", "Route de Baliri"), base.sorties().toutes().first().map { it.nom })
            assertEquals(40_694.5, base.sorties().total())
        } finally {
            base.close()
        }
    }
}

@Entity
data class SortieDEssai(@PrimaryKey(autoGenerate = true) val id: Long = 0, val nom: String, val metres: Double)

@Dao
interface SortiesDEssai {
    @Insert
    suspend fun ajoute(sortie: SortieDEssai)

    @Query("SELECT * FROM SortieDEssai ORDER BY id")
    fun toutes(): Flow<List<SortieDEssai>>

    @Query("SELECT SUM(metres) FROM SortieDEssai")
    suspend fun total(): Double
}

@Database(entities = [SortieDEssai::class], version = 1, exportSchema = false)
@ConstructedBy(BaseDEssaiConstructor::class)
abstract class BaseDEssai : RoomDatabase() {
    abstract fun sorties(): SortiesDEssai
}

// Room en écrit la suite, pour chaque système.
@Suppress("KotlinNoActualForExpect")
expect object BaseDEssaiConstructor : RoomDatabaseConstructor<BaseDEssai> {
    override fun initialize(): BaseDEssai
}
