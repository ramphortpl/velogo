import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.kotlin.multiplatform)
}

// Tout ce qui calcule. Rien d'Android ni de Java ici : l'iPhone reprendra ce module tel quel.
kotlin {
    jvm {
        compilerOptions.jvmTarget = JvmTarget.JVM_17
    }
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        commonMain.dependencies {
            api(libs.okio)
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}

// L'iPhone simulé démarre ailleurs que dans le projet : on lui dit où sont les données des tests.
tasks.withType<org.jetbrains.kotlin.gradle.targets.native.tasks.KotlinNativeSimulatorTest>().configureEach {
    environment("SIMCTL_CHILD_VELOGO_CORTE", rootDir.resolve("fabrique/corte").path)
}
