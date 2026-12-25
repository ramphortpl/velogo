import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.android.multiplatform)
    alias(libs.plugins.ksp)
}

// La base de données, la même sur Android et sur iPhone. Les vraies tables arrivent au jalon 3 ; ici, une base d'essai prouve,
// dans les tests, que Room, son générateur de code et SQLite s'entendent sur les deux systèmes.
kotlin {
    jvm {
        compilerOptions.jvmTarget = JvmTarget.JVM_17
    }
    android {
        namespace = "fr.velogo.donnees"
        compileSdk {
            version = release(37) { minorApiLevel = 1 }
        }
        minSdk = 26
        compilerOptions.jvmTarget = JvmTarget.JVM_17
    }
    iosArm64()
    iosSimulatorArm64()

    compilerOptions.freeCompilerArgs.add("-Xexpect-actual-classes") // chaque système a sa façon d'ouvrir la base

    sourceSets {
        commonMain.dependencies {
            api(libs.room3.runtime)
            implementation(libs.sqlite.bundled)
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
            implementation(libs.coroutines.test)
        }
    }
}

dependencies {
    add("kspJvmTest", libs.room3.compiler)
    add("kspIosSimulatorArm64Test", libs.room3.compiler)
}
